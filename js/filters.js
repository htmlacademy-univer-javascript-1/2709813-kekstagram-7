import { renderThumbnails } from './thumbnails.js';
import { debounce } from './util.js';

const RANDOM_PHOTOS_COUNT = 10;
const RERENDER_DELAY = 500;
const FIRST_ITEM_INDEX = 0;
const ACTIVE_BUTTON_CLASS = 'img-filters__button--active';
const INACTIVE_FILTERS_CLASS = 'img-filters--inactive';
const FILTER_DEFAULT = 'filter-default';
const FILTER_RANDOM = 'filter-random';
const FILTER_DISCUSSED = 'filter-discussed';

const filtersElement = document.querySelector('.img-filters');
const filtersFormElement = filtersElement.querySelector('.img-filters__form');
const picturesContainerElement = document.querySelector('.pictures');

const getRandomPhotos = (photos) => {
  const photosCopy = photos.slice();

  for (let i = photosCopy.length - 1; i > FIRST_ITEM_INDEX; --i) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    const currentPhoto = photosCopy[i];
    photosCopy[i] = photosCopy[randomIndex];
    photosCopy[randomIndex] = currentPhoto;
  }

  return photosCopy.slice(FIRST_ITEM_INDEX, RANDOM_PHOTOS_COUNT);
};

const getFilteredPhotos = (photos, filterId) => {
  switch (filterId) {
    case FILTER_RANDOM:
      return getRandomPhotos(photos);
    case FILTER_DISCUSSED:
      return photos
        .slice()
        .sort((firstPhoto, secondPhoto) => secondPhoto.comments.length - firstPhoto.comments.length);
    case FILTER_DEFAULT:
    default:
      return photos.slice();
  }
};

const renderFilteredPhotos = (photos, filterId) => {
  const currentThumbnailElements = picturesContainerElement.querySelectorAll('.picture');
  currentThumbnailElements.forEach((thumbnailElement) => {
    thumbnailElement.remove();
  });

  renderThumbnails(getFilteredPhotos(photos, filterId));
};

const debouncedRender = debounce(renderFilteredPhotos, RERENDER_DELAY);

const initFilters = (photos) => {
  filtersElement.classList.remove(INACTIVE_FILTERS_CLASS);

  const onFiltersFormClick = (evt) => {
    const buttonElement = evt.target.closest('.img-filters__button');
    if (!buttonElement) {
      return;
    }

    const activeButtonElement = filtersFormElement.querySelector(`.${ACTIVE_BUTTON_CLASS}`);
    if (activeButtonElement) {
      activeButtonElement.classList.remove(ACTIVE_BUTTON_CLASS);
    }
    buttonElement.classList.add(ACTIVE_BUTTON_CLASS);

    debouncedRender(photos, buttonElement.id);
  };

  filtersFormElement.addEventListener('click', onFiltersFormClick);
};

export { initFilters };
