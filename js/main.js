import { loadData } from './api.js';
import { renderThumbnails } from './thumbnails.js';
import { initUploadForm } from './upload-form.js';
import { showDataLoadError } from './messages.js';

initUploadForm();

loadData()
  .then((photos) => {
    renderThumbnails(photos);
  })
  .catch(() => {
    showDataLoadError();
  });
