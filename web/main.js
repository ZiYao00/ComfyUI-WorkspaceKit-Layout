import { app } from "../../scripts/app.js";

const EXTENSION_NAME = "WorkspaceKit.Layout";

app.registerExtension({
  name: EXTENSION_NAME,
  async setup() {
    console.info(
      "[WorkspaceKit Layout] Pre-alpha repository foundation loaded. Layout commands are not implemented yet.",
    );
  },
});
