"""Versioned contract for stored project documents.

Limits mirror apps/web/src/optical.ts. Both sides are tested against
packages/design-contract/cases.json.
"""

from typing import Annotated, Any, Literal

from pydantic import BaseModel, ConfigDict, Field, ValidationError, model_validator

NETWORK_DESIGN_KIND = "fiberlearn-network-design"
NETWORK_DESIGN_SCHEMA_VERSION = 1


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
    nodes: Annotated[
        list[Annotated[PassiveNode | SplitterNode, Field(discriminator="kind")]],
        Field(max_length=200),
    ]

    @model_validator(mode="after")
    def unique_node_ids(self) -> "NetworkDesign":
        if len({node.id for node in self.nodes}) != len(self.nodes):
            raise ValueError("Node IDs must be unique")
        return self


class NetworkDesignDocument(Strict):
    kind: Literal["fiberlearn-network-design"]
    design: NetworkDesign


# A new project type is added by registering its document model here.
DOCUMENT_MODELS: dict[str, type[BaseModel]] = {NETWORK_DESIGN_KIND: NetworkDesignDocument}


def validate_project_document(document: dict[str, Any]) -> None:
    """Accept an empty placeholder or a document of a known kind; reject anything else."""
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
