import { createContext, useContext } from 'react';

// switchTo(section, address?) plays the transition and opens that side of the shop.
export const SwitchContext = createContext(() => {});
export const useSwitchSection = () => useContext(SwitchContext);
