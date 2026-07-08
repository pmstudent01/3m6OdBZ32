_vehicles = {
    1: {"id": 1, "nickName": "The Lisa Marie", "vin": "4M2DV11W4RDJ53329", "make": "Mercury", "model": "Villager", "year": "1994", "miles": 159864},
    2: {"id": 2, "nickName": "Dolly", "vin": "JN8AZ2KR1AT169594", "make": "Nissan", "model": "Cube", "year": "2010", "miles": 59000},
}
_next_id = 3


def get_all():
    return list(_vehicles.values())


def get_by_id(id: int):
    return _vehicles.get(id)


def create(data: dict):
    global _next_id

    if not data or "vin" not in data:
        raise ValueError("missing_vin")

    vin = data["vin"]
    for vehicle in _vehicles.values():
        if vehicle["vin"] == vin:
            raise ValueError("vin_duplicate", vehicle["id"])

    vehicle = {"id": _next_id, **data}
    _vehicles[_next_id] = vehicle
    _next_id += 1
    return vehicle


def update(id: int, data: dict):
    if not data:
        raise ValueError("bad_body")

    vehicle = _vehicles.get(id)
    if vehicle is None:
        return None

    vehicle.update(data)
    return vehicle


def delete(id: int):
    if id in _vehicles:
        del _vehicles[id]
        return True
    return False
