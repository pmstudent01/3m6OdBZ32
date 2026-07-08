from vehicle_service_collection_sdk import VehicleServiceCollectionSdk

_client = None


def get_sdk_client() -> VehicleServiceCollectionSdk:
    """
    Returns a configured VehicleServiceCollectionSdk instance pointing at
    http://localhost:5000. The SDK is installed as a local editable package
    from postman/sdks/Collections SDKs/Vehicle Service Collection/python/.
    """
    global _client
    if _client is None:
        _client = VehicleServiceCollectionSdk(base_url="http://localhost:5000")
    return _client
