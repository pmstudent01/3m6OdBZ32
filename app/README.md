# Vehicle Service — Python Implementation

A Flask implementation of the Vehicle Service REST API, built against the **Vehicle Service Collection** contract and powered by the generated **Python SDK**.

---

## Setup

### 1. Install the SDK (local package)

```bash
pip install -e "postman/sdks/Collections SDKs/Vehicle Service Collection/python"
```

### 2. Install app dependencies

```bash
pip install -r app/requirements.txt
```

### 3. Configure environment variables

| Variable  | Required | Default | Description                          |
|-----------|----------|---------|--------------------------------------|
| `API_KEY` | ✅ yes   | —       | Value expected in `X-API-Key` header |
| `PORT`    | no       | `5000`  | Port the server listens on           |

```bash
export API_KEY=my-secret-key
export PORT=5000
```

### 4. Run the server

```bash
python -m app.main
```

The service starts at `http://localhost:5000`.

---

## Endpoints

| Method   | Path               | Success | Description              |
|----------|--------------------|---------|--------------------------|
| `GET`    | `/vehicles`        | 200     | List all vehicles        |
| `POST`   | `/vehicles`        | 201     | Create a new vehicle     |
| `GET`    | `/vehicles/<id>`   | 200     | Retrieve a vehicle by ID |
| `PATCH`  | `/vehicles/<id>`   | 200     | Update a vehicle         |
| `DELETE` | `/vehicles/<id>`   | 204     | Delete a vehicle         |

All endpoints require the `X-API-Key` header.

---

## File Structure

```
app/
├── __init__.py       # Package marker
├── main.py           # Flask entry point
├── config.py         # Environment variable config
├── auth.py           # X-API-Key authentication decorator
├── store.py          # In-memory vehicle store (seeded with 2 vehicles)
├── vehicles.py       # Blueprint with all 5 route handlers
├── sdk_client.py     # SDK client factory (get_sdk_client())
└── requirements.txt  # Python dependencies
```

---

## Using the SDK client

`sdk_client.py` exposes `get_sdk_client()` which returns a configured `VehicleServiceCollectionSdk` instance pointing at `http://localhost:5000`. Use it to make outbound calls or in tests:

```python
from app.sdk_client import get_sdk_client
from vehicle_service_collection_sdk.models import CreateAVehicleRequest

sdk = get_sdk_client()

# List all vehicles
vehicles = sdk.vehicle_service_collection_sdk.get_all_vehicles()

# Create a vehicle
new_vehicle = sdk.vehicle_service_collection_sdk.create_a_vehicle(
    CreateAVehicleRequest(
        nick_name="Road Runner",
        vin="1HGCM82633A123456",
        make="Honda",
        model="Accord",
        year="2003",
        miles=88000,
    )
)
```
