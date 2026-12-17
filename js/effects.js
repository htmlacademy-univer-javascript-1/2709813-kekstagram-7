const DEFAULT_EFFECT = 'none';
const EFFECT_CONNECT_MODE = 'lower';
const EFFECT_UPDATE_EVENT = 'update';
const INITIAL_SLIDER_MIN = 0;
const INITIAL_SLIDER_MAX = 1;
const INITIAL_SLIDER_START = 1;
const INITIAL_SLIDER_STEP = 0.1;
const DECIMAL_PLACES = 1;
const FIRST_SLIDER_VALUE_INDEX = 0;

const CHROME_MIN = 0;
const CHROME_MAX = 1;
const CHROME_STEP = 0.1;

const SEPIA_MIN = 0;
const SEPIA_MAX = 1;
const SEPIA_STEP = 0.1;

const MARVIN_MIN = 0;
const MARVIN_MAX = 100;
const MARVIN_STEP = 1;

const PHOBOS_MIN = 0;
const PHOBOS_MAX = 3;
const PHOBOS_STEP = 0.1;

const HEAT_MIN = 1;
const HEAT_MAX = 3;
const HEAT_STEP = 0.1;

const EFFECTS = {
  chrome: {
    min: CHROME_MIN,
    max: CHROME_MAX,
    step: CHROME_STEP,
    getFilter(value) {
      return `grayscale(${value})`;
    },
  },
  sepia: {
    min: SEPIA_MIN,
    max: SEPIA_MAX,
    step: SEPIA_STEP,
    getFilter(value) {
      return `sepia(${value})`;
    },
  },
  marvin: {
    min: MARVIN_MIN,
    max: MARVIN_MAX,
    step: MARVIN_STEP,
    getFilter(value) {
      return `invert(${value}%)`;
    },
  },
  phobos: {
    min: PHOBOS_MIN,
    max: PHOBOS_MAX,
    step: PHOBOS_STEP,
    getFilter(value) {
      return `blur(${value}px)`;
    },
  },
  heat: {
    min: HEAT_MIN,
    max: HEAT_MAX,
    step: HEAT_STEP,
    getFilter(value) {
      return `brightness(${value})`;
    },
  },
};

const uploadFormElement = document.querySelector('.img-upload__form');
const previewImageElement = uploadFormElement.querySelector('.img-upload__preview img');
const effectLevelContainerElement = uploadFormElement.querySelector('.img-upload__effect-level');
const effectLevelValueElement = uploadFormElement.querySelector('.effect-level__value');
const sliderElement = uploadFormElement.querySelector('.effect-level__slider');
const effectsListElement = uploadFormElement.querySelector('.effects__list');
const defaultEffectRadioElement = uploadFormElement.querySelector('#effect-none');

let activeEffect = DEFAULT_EFFECT;

const formatValue = (value) => parseFloat(value.toFixed(DECIMAL_PLACES)).toString();

const hideSlider = () => {
  effectLevelContainerElement.classList.add('hidden');
  previewImageElement.style.filter = '';
  effectLevelValueElement.value = '';
};

const showSlider = () => {
  effectLevelContainerElement.classList.remove('hidden');
};

const updateEffectOutput = (rawValue) => {
  const formattedValue = formatValue(+rawValue);
  effectLevelValueElement.value = formattedValue;

  const effectConfig = EFFECTS[activeEffect];
  if (effectConfig) {
    previewImageElement.style.filter = effectConfig.getFilter(formattedValue);
  }
};

const createSlider = () => {
  noUiSlider.create(sliderElement, {
    range: {
      min: INITIAL_SLIDER_MIN,
      max: INITIAL_SLIDER_MAX,
    },
    start: INITIAL_SLIDER_START,
    step: INITIAL_SLIDER_STEP,
    connect: EFFECT_CONNECT_MODE,
  });

  sliderElement.noUiSlider.on(EFFECT_UPDATE_EVENT, (sliderValues) => {
    if (activeEffect === DEFAULT_EFFECT) {
      return;
    }
    updateEffectOutput(sliderValues[FIRST_SLIDER_VALUE_INDEX]);
  });
};

const applyEffect = (effectName) => {
  activeEffect = effectName;
  const effectConfig = EFFECTS[effectName];

  if (effectName === DEFAULT_EFFECT || !effectConfig) {
    hideSlider();
    return;
  }

  showSlider();
  sliderElement.noUiSlider.updateOptions({
    range: {
      min: effectConfig.min,
      max: effectConfig.max,
    },
    step: effectConfig.step,
    start: effectConfig.max,
  }, true);

  sliderElement.noUiSlider.set(effectConfig.max);
  updateEffectOutput(effectConfig.max);
};

const onEffectsChange = (evt) => {
  const targetRadioElement = evt.target.closest('.effects__radio');
  if (!targetRadioElement) {
    return;
  }
  applyEffect(targetRadioElement.value);
};

const resetEffects = () => {
  defaultEffectRadioElement.checked = true;
  applyEffect(DEFAULT_EFFECT);
};

const initEffects = () => {
  createSlider();
  effectsListElement.addEventListener('change', onEffectsChange);
  resetEffects();
};

export { initEffects, resetEffects };
