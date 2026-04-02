from .pune import router as pune_router
from .mumbai import router as mumbai_router
from .bangalore import router as bangalore_router

all_routers = [pune_router, mumbai_router, bangalore_router]

__all__ = ["all_routers", "pune_router", "mumbai_router", "bangalore_router"]
