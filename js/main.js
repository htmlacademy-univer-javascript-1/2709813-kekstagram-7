import { loadData } from './api.js';
import { renderThumbnails } from './thumbnails.js';
import { initUploadForm } from './upload-form.js';
import { initFilters } from './filters.js';
import { showDataLoadError } from './messages.js';

initUploadForm();

loadData()
  .then((photos) => {
    renderThumbnails(photos);
    initFilters(photos);
  })
  .catch((err) => {
    void err;
    showDataLoadError();
  });
