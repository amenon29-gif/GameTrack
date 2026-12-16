const express = require('express');
const path = require('node:path');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`GameTrack running at http://localhost:${port}`));
}

module.exports = app;
