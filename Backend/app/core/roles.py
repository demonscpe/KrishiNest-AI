ROLE_DEFINITIONS = {
    "super_admin": {
        "name": "Super Admin",
        "description": "Complete platform management.",
        "permissions": ["*"],
    },
    "nursery_owner": {
        "name": "Nursery Owner",
        "description": "Manage nursery operations, workers, seedlings, inventory, and sales.",
        "permissions": [
            "nursery:manage",
            "workers:manage",
            "seedlings:manage",
            "inventory:manage",
            "sales:manage",
        ],
    },
    "nursery_worker": {
        "name": "Nursery Worker",
        "description": "Manage assigned nursery activities.",
        "permissions": [
            "assigned_nursery:read",
            "assigned_seedlings:manage",
        ],
    },
    "farmer": {
        "name": "Farmer",
        "description": "Access agricultural services and purchase seedlings.",
        "permissions": [
            "agriculture:read",
            "farm:manage",
            "marketplace:purchase",
        ],
    },
    "agriculture_expert": {
        "name": "Agriculture Expert",
        "description": "Review agricultural recommendations and provide guidance.",
        "permissions": [
            "recommendations:review",
            "agriculture:guidance",
        ],
    },
}

VALID_ROLE_IDS = frozenset(ROLE_DEFINITIONS)
