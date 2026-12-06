"""RailSaathi backend package with lazy FastAPI application export."""

__all__ = ["app"]


def __getattr__(name):
    # Keep ``from app import app`` compatible without importing production
    # settings when test modules import ``app.services``.
    if name == "app":
        from .main import app
        return app
    raise AttributeError(name)
