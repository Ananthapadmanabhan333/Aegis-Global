# Aegis Global: System Architecture

## Core Components
Aegis Global uses a modern, scalable, cloud-native microservices architecture. Focus is entirely on high ingestion throughput, low-latency inferencing, and scalable alerting.

### 1. Data Ingestion Layer
- **Async Collectors:** Microservices written in Golang/Python pulling from NASA, OpenWeatherMap, and USGS River APIs.
- **Message Broker:** Apache Kafka. Standardizes and queues high-velocity geographic telemetry points.
- **Stream Processing:** Apache Flink or Faust (Python) for joining multiple data streams (e.g., joining real-time rainfall with static topography).

### 2. AI Modeling Layer
- **Framework:** PyTorch models served via TorchServe or FastAPI/Celery workers.
- **Flood Model:** Long Short-Term Memory (LSTM) network taking sequences of (rainfall, elevation, river_level, soil_moisture) and predicting binary / continuous flood probabilities.
- **Cyclone Model:** Transformer-based time-series forecasting predicting the specific trajectory and pressure drop of the cyclone over geographic grids.

### 3. Data Storage
- **Transactional DB:** PostgreSQL with `PostGIS` extension for heavy geospatial queries (e.g., finding all users within a multipolygon risk area).
- **Caching & State:** Redis cluster for sub-millisecond read access to the latest risk scores for the API layer and caching geohash grids.

### 4. Alert Engine & Geo-Intelligence
- A scalable notification worker pool pulling users from PostGIS who intersect with a predicted `High Risk` polygon.
- Integrations with Twilio (SMS/WhatsApp) and Firebase Cloud Messaging (Push).

### 5. API Layer
- **Gateway:** Kong API Gateway for rate limiting and API key management.
- **Service:** FastAPI providing OpenAPI-spec compliant endpoints.

## Architecture Diagram (Mermaid)

```mermaid
graph TD
    %% External Data Sources
    subgraph Data Sources
        NASA[NASA Satellite API]
        OWM[OpenWeatherMap]
        River[USGS River Sensors]
    end

    %% Ingestion Layer
    subgraph Ingestion Layer
        Ingestor[Async Go/Python Ingestors]
        Kafka[Apache Kafka Cluster]
        Normalizer[Data Normalization Stream]
    end

    %% AI Layer
    subgraph AI Modeling & Processing
        ModelServing[PyTorch Model Serving API]
        LSTM[Flood Risk LSTM]
        Seq[Cyclone Path Transformer]
    end

    %% Storage Layer
    subgraph Storage
        PostGIS[(PostgreSQL + PostGIS)]
        Redis[(Redis Cache)]
    end

    %% Core Services
    subgraph Core
        FastAPI[FastAPI Backend Layer]
        AlertWorker[Alert Engine & Notification Workers]
        RoutingService[Google Maps Evacuation Routing]
    end

    %% Output Clients
    subgraph Clients
        WebDash[React/Mapbox Dashboard]
        APIClient[Enterprise API Integrations]
        MobileApp[Mobile Users]
    end

    %% Data Flow
    NASA --> Ingestor
    OWM --> Ingestor
    River --> Ingestor
    Ingestor --> Kafka
    Kafka --> Normalizer
    Normalizer --> ModelServing
    ModelServing --> LSTM
    ModelServing --> Seq
    
    LSTM --> Redis
    Seq --> Redis
    LSTM --> PostGIS
    Seq --> PostGIS

    FastAPI --> Redis
    FastAPI --> PostGIS
    FastAPI --> RoutingService
    
    PostGIS -. Trigger .-> AlertWorker
    AlertWorker --> MobileApp

    WebDash --> FastAPI
    APIClient --> FastAPI
```
