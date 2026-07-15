"""ComfyUI-WorkspaceKit-Layout package entry point."""

WEB_DIRECTORY = "./web"

# This plugin currently provides a frontend extension only. Node mappings remain
# explicit so ComfyUI can import the package without treating it as incomplete.
NODE_CLASS_MAPPINGS = {}
NODE_DISPLAY_NAME_MAPPINGS = {}

__all__ = [
    "WEB_DIRECTORY",
    "NODE_CLASS_MAPPINGS",
    "NODE_DISPLAY_NAME_MAPPINGS",
]
