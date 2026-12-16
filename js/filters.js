import { renderThumbnails } from './thumbnails.js';
import { debounce } from './util.js';

const RANDOM_PHOTOS_COUNT = 10;
const RERENDER_DELAY = 500;

const filtersElement = document.querySelector('.img-filters');
const filtersForm = filtersElement.querySelector('.img-filters__form');
const picturesContainer = document.querySelector('.pictures');

const getFilteredPhotos = (photos, filterId) => {
  switch (filterId) {
    case 'filter-random':
      return photos
        .slice()
        .sort(() => Math.random() - 0.5)
        .slice(0, RANDOM_PHOTOS_COUNT);
    case 'filter-discussed':
      return photos
        .slice()
        .sort((a, b) => b.comments.length - a.comments.length);
    case 'filter-default':
    default:
      return photos.slice();
  }
};

const renderFilteredPhotos = (photos, filterId) => {
  picturesContainer.querySelectorAll('.picture').forEach((picture) => {
    picture.remove();
  });

  renderThumbnails(getFilteredPhotos(photos, filterId));
};

const debouncedRender = debounce(renderFilteredPhotos, RERENDER_DELAY);

const initFilters = (photos) => {
  filtersElement.classList.remove('img-filters--inactive');

  filtersForm.addEventListener('click', (evt) => {
    const button = evt.target.closest('.img-filters__button');
    if (!button) {
      return;
    }

    const activeButton = filtersForm.querySelector('.img-filters__button--active');
    if (activeButton) {
      activeButton.classList.remove('img-filters__button--active');
    }
    button.classList.add('img-filters__button--active');

    debouncedRender(photos, button.id);
  });
};

export { initFilters };
