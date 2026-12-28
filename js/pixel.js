// Sprites are 2D arrays of palette indexes. 0 is transparent.
const PALETTE = [null, '#1d2b34', '#d93a32', '#f28c18', '#ffd62e', '#3f9b4b', '#b9854b', '#8fa3ad', '#ffffff'];
const art = text => text.split(' ').map(row => [...row].map(Number));
const SPRITES = {
  apple:  art('00050000 00510000 02212200 22822220 22222220 22222220 02222200 00202000'),
  orange: art('00055000 00333300 03383330 33333333 33333333 33333333 03333330 00333300'),
  banana: art('00000010 00000440 00000440 00004440 00044440 44444400 04444000 00000000'),
  mango:  art('00001000 00055000 00443300 04443330 44433320 44333220 03332200 00222000'),
  juice:  art('00000700 00007000 07777770 07333370 07333370 07333370 07333370 00777700'),
  box:    art('11111111 16661661 16661661 11111111 16666661 16888861 16666661 11111111'),
  kiwi:   art('00000000 00666600 06565660 66666566 65666666 06666660 00666600 00000000'),
  other:  art('00000000 07777770 07111170 07177170 07177170 07111170 07777770 00000000'),
  machine: art('00111100 00177100 11111111 17777771 17477271 17777771 11111111 11000011'),
  bolt:    art('00144100 01777710 11177111 17477471 17777771 17111171 01777710 00111100'),
};
export const spriteFor = label => {
  const t = label.toLowerCase();
  return ['box', 'juice', 'kiwi', 'apple', 'orange', 'banana', 'mango'].find(k => t.includes(k)) ?? 'other';
};
export function draw(ctx, key, x, y, size = 4) {
  SPRITES[key].forEach((row, r) => row.forEach((c, i) => {
    if (c) { ctx.fillStyle = PALETTE[c]; ctx.fillRect(x + i * size, y + r * size, size, size); }
  }));
}
