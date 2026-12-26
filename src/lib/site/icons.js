import {
  faBars,
  faFlask,
  faHouse,
  faLaptopCode,
  faMagnifyingGlass,
  faPen,
  faUser,
} from '@fortawesome/free-solid-svg-icons';

/**
 * String name → icon object map. Keeps the nav config in `config.js`
 * declarative (same pattern as the old FontAwesome `library.add(fas)` setup).
 *
 * Names follow Font Awesome 6 solid free set.
 * @type {Record<string, import('@fortawesome/free-solid-svg-icons').IconDefinition>}
 */
export const icons = {
  house: faHouse,
  pen: faPen,
  flask: faFlask,
  'laptop-code': faLaptopCode,
  user: faUser,
  bars: faBars,
  search: faMagnifyingGlass,
};
