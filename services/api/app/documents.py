"""Versioned contracts for stored FiberLearn project documents."""
from typing import Annotated, Any, Literal

from pydantic import BaseModel, ConfigDict, Field, ValidationError, model_validator

NETWORK_DESIGN_KIND = "fiberlearn-network-design"
NETWORK_DESIGN_SCHEMA_VERSION = 1
BRANCHED_PON_KIND = "fiberlearn-branched-pon"
BRANCHED_PON_SCHEMA_VERSION = 1


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, allow_inf_nan=False)


NodeText = Annotated[str, Field(max_length=100)]
NodeLoss = Annotated[float, Field(ge=0, le=50)]


class PassiveNode(Strict):
    id: Annotated[str, Field(min_length=1, max_length=100)]
    kind: Literal["connector", "splice", "odf"]
    label: NodeText
    lossDb: NodeLoss


class SplitterNode(Strict):
    id: Annotated[str, Field(min_length=1, max_length=100)]
    kind: Literal["splitter"]
    label: NodeText
    lossDb: NodeLoss
    splitRatio: Annotated[int, Field(ge=1, le=128)]
    excessLossDb: Annotated[float, Field(ge=0, le=30)]


class NetworkDesign(Strict):
    name: Annotated[str, Field(max_length=160)]
    lengthKm: Annotated[float, Field(ge=0, le=500)]
    attenuationDbKm: Annotated[float, Field(ge=0, le=10)]
    txPowerDbm: Annotated[float, Field(ge=-60, le=30)]
    rxSensitivityDbm: Annotated[float, Field(ge=-60, le=10)]
    requiredMarginDb: Annotated[float, Field(ge=0, le=30)]
    nodes: Annotated[list[Annotated[PassiveNode | SplitterNode, Field(discriminator="kind")]], Field(max_length=200)]

    @model_validator(mode="after")
    def unique_node_ids(self) -> "NetworkDesign":
        if len({node.id for node in self.nodes}) != len(self.nodes):
            raise ValueError("Node IDs must be unique")
        return self


class NetworkDesignDocument(Strict):
    kind: Literal["fiberlearn-network-design"]
    design: NetworkDesign


class PonOlt(Strict):
    id: Annotated[str, Field(min_length=1, max_length=100)]
    kind: Literal["olt"]
    label: NodeText


class PonSplitter(Strict):
    id: Annotated[str, Field(min_length=1, max_length=100)]
    kind: Literal["splitter"]
    label: NodeText
    ratio: Annotated[int, Field(ge=2, le=128)]
    excessLossDb: Annotated[float, Field(ge=0, le=30)]


class PonOnt(Strict):
    id: Annotated[str, Field(min_length=1, max_length=100)]
    kind: Literal["ont"]
    label: NodeText
    sensitivityDbm: Annotated[float, Field(ge=-60, le=10)]


class PonLink(Strict):
    id: Annotated[str, Field(min_length=1, max_length=100)]
    from_: Annotated[str, Field(alias="from", min_length=1, max_length=100)]
    to: Annotated[str, Field(min_length=1, max_length=100)]
    segment: Literal["feeder", "distribution", "drop"]
    lengthKm: Annotated[float, Field(ge=0, le=500)]
    attenuationDbKm: Annotated[float, Field(ge=0, le=10)]
    connectorCount: Annotated[int, Field(ge=0, le=500)]
    connectorLossDb: Annotated[float, Field(ge=0, le=20)]
    spliceCount: Annotated[int, Field(ge=0, le=1000)]
    spliceLossDb: Annotated[float, Field(ge=0, le=20)]
    otherLossDb: Annotated[float, Field(ge=0, le=50)]


class BranchedPonDesign(Strict):
    name: Annotated[str, Field(min_length=1, max_length=160)]
    txPowerDbm: Annotated[float, Field(ge=-60, le=30)]
    requiredMarginDb: Annotated[float, Field(ge=0, le=30)]
    nodes: Annotated[list[Annotated[PonOlt | PonSplitter | PonOnt, Field(discriminator="kind")]], Field(min_length=2, max_length=200)]
    links: Annotated[list[PonLink], Field(min_length=1, max_length=400)]

    @model_validator(mode="after")
    def validate_topology(self) -> "BranchedPonDesign":
        ids = [node.id for node in self.nodes]
        if len(ids) != len(set(ids)):
            raise ValueError("PON node IDs must be unique")
        link_ids = [link.id for link in self.links]
        if len(link_ids) != len(set(link_ids)):
            raise ValueError("PON link IDs must be unique")
        by_id = {node.id: node for node in self.nodes}
        olts = [node for node in self.nodes if node.kind == "olt"]
        if len(olts) != 1:
            raise ValueError("PON design requires exactly one OLT")
        parents: dict[str, int] = {}
        children: dict[str, list[str]] = {}
        for link in self.links:
            if link.from_ not in by_id or link.to not in by_id or link.from_ == link.to:
                raise ValueError("PON link references an invalid node")
            source, target = by_id[link.from_], by_id[link.to]
            if source.kind == "ont" or target.kind == "olt":
                raise ValueError("PON links must flow from OLT toward ONTs")
            if source.kind == "olt" and target.kind == "ont":
                raise ValueError("PON ONTs must be reached through at least one passive splitter")
            if link.segment == "feeder" and source.kind != "olt":
                raise ValueError("Feeder links must start at OLT")
            if link.segment == "distribution" and source.kind != "splitter":
                raise ValueError("Distribution links must start at a splitter")
            if link.segment == "drop" and target.kind != "ont":
                raise ValueError("Drop links must end at an ONT")
            if target.kind == "ont" and link.segment != "drop":
                raise ValueError("ONTs must be reached through drop links")
            if target.kind == "splitter" and link.segment == "drop":
                raise ValueError("Drop links cannot feed splitters")
            parents[link.to] = parents.get(link.to, 0) + 1
            children.setdefault(link.from_, []).append(link.to)
        for node in self.nodes:
            if node.kind == "splitter" and len(children.get(node.id, [])) > node.ratio:
                raise ValueError(
                    f"Splitter capacity exceeded: 1:{node.ratio} supports at most "
                    f"{node.ratio} directly connected outputs"
                )
            expected = 0 if node.kind == "olt" else 1
            if parents.get(node.id, 0) != expected:
                raise ValueError("Every non-OLT node must have exactly one parent")
            if node.kind == "ont" and children.get(node.id):
                raise ValueError("ONTs cannot have children")
            if node.kind == "splitter" and not children.get(node.id):
                raise ValueError("Every splitter must feed a downstream node")
        visited: set[str] = set()
        active: set[str] = set()

        def walk(node_id: str) -> None:
            if node_id in active:
                raise ValueError("PON topology contains a cycle")
            if node_id in visited:
                return
            active.add(node_id)
            for child in children.get(node_id, []):
                walk(child)
            active.remove(node_id)
            visited.add(node_id)

        walk(olts[0].id)
        if len(visited) != len(self.nodes):
            raise ValueError("PON topology contains unreachable nodes")
        return self


class BranchedPonDocument(Strict):
    kind: Literal["fiberlearn-branched-pon"]
    design: BranchedPonDesign


DOCUMENT_MODELS: dict[str, type[BaseModel]] = {
    NETWORK_DESIGN_KIND: NetworkDesignDocument,
    BRANCHED_PON_KIND: BranchedPonDocument,
}


def validate_project_document(document: dict[str, Any]) -> None:
    """Accept an empty placeholder or a document of a known, versioned kind."""
    if not document:
        return
    kind = document.get("kind")
    model = DOCUMENT_MODELS.get(kind) if isinstance(kind, str) else None
    if model is None:
        raise ValueError("Unsupported project document kind")
    try:
        model.model_validate(document)
    except ValidationError as exc:
        first = exc.errors()[0]
        location = ".".join(str(part) for part in first["loc"])
        raise ValueError(f"Invalid project document at {location}: {first['msg']}") from None
