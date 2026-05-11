import app from './app';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(
    `Image API available at http://localhost:${PORT}/api/images?filename=<name>&width=<w>&height=<h>`,
  );
});
