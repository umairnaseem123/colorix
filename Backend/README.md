# ColorIX backend

Run `node server.js` from this directory, then start the Vite app in `Frontend`.

The API persists users and inspection results in `Backend/data/store.json`, and safely saves uploaded fabric images in `uploads/`. Set `JWT_SECRET` and `FRONTEND_URL` before deployment. The image analyzer is a dependency-free visual baseline so this project works immediately; replace `analyzeFabric` in `server.js` with an ONNX/TensorFlow inference adapter when trained defect data is available.
