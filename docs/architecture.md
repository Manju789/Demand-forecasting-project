## Architecture Overview

Below is a mermaid diagram describing the recommended architecture for the Medtronic-style demand forecasting system.

```mermaid
flowchart LR
  subgraph Data
    ERP[ERP / Orders] -->|daily export| S3[(Data Lake / S3)]
    EDI[EDI / Partners] --> S3
    MES[Mfg / MES] --> S3
    Service[Field Service Logs] --> S3
  end

  subgraph ETL
    S3 -->|ELT| Delta[Delta Tables / Feature Store]
    Delta --> FeaturePipelines[Feature Pipelines]
  end

  subgraph Modeling
    FeaturePipelines --> Training[Model Training (weekly)]
    Training --> ModelRegistry[Model Registry (MLflow)]
    ModelRegistry --> Scoring[Batch Scoring / API]
  end

  subgraph Optimization
    Scoring --> Optimizer[Inventory Optimization Engine]
    Optimizer --> Replenishment[PO/Transfer Suggestions]
  end

  subgraph App
    Scoring --> Dashboard[Frontend Dashboard]
    Replenishment --> Dashboard
    Dashboard --> Planners[Supply Planners]
  end

  subgraph Orchestration
    Airflow[Airflow / Prefect] --> FeaturePipelines
    Airflow --> Training
    Airflow --> Scoring
    Airflow --> Optimizer
  end

  Security[RBAC / Audit / Encryption]
  Security -.-> Delta
  Security -.-> ModelRegistry
  Security -.-> Dashboard
```

Place this diagram in the `docs` folder and reference it from the project `README.md` for architecture discussion.
