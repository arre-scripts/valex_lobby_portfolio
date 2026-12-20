export const modePicture = (mode: string) => (import.meta.env.DEV ? `/src/pages/modes/dev-images/${mode}.webp` : `https://cfx-nui-valex_pvp/images/modes/${mode}.webp`);

export const eventPicture = (effect: string) => `./events/${effect}.webp`;

export const weaponPicture = (weapon: string) => `./weapons/${weapon}.png`;
