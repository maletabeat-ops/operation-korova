# Картинки, которые стоит сгенерировать (Nano Banana и т. п.)

> Уже подключены: фон магазина, 5 карточек режимов, 3 карточки карт, молоко, Ксенонит, сумка магазина, 6 значков лиг, фон онлайн-лобби. Осталось по желанию: вертикальная заставка для телефона (п. 5).

Игра уже работает без них: на их месте стоят нарисованные кодом заглушки. Сгенерируй картинку, пришли её мне, и я подключу её в игру.

Общие правила для всех промптов:
- Стиль: тот же, что у заставки меню: ночь, неоновый зелёный луч, мультяшно-реалистичный 3D-рендер, сочные цвета, без текста и логотипов.
- Нельзя: надписи, буквы, водяные знаки, реальные бренды.

---

## 1. Фон магазина — `assets/shop-bg.webp` (самое важное)
Размер **2048×1152** (16:9). Это задник витрины: перед ним в 3D крутится тарелка игрока на подиуме. Поэтому **центр картинки должен быть пустым** (там будет тарелка), а «пол» — в нижней трети.

```
Wide 16:9 background for a mobile game shop screen. Interior of a futuristic alien spaceship showroom at night:
glowing purple and magenta neon walls, golden spotlights shining down from the ceiling, holographic shelves with
small glowing items along the left and right edges, reflective dark floor with a subtle neon grid in the bottom third.
The CENTER of the image is EMPTY open space (a 3D object will be placed there). Soft volumetric light, depth of field,
cartoon-realistic 3D render, vibrant, high detail. No text, no letters, no logos, no UFO in the center.
```

## 2. Карточки режимов — `assets/cards/m-*.webp`
Размер **960×540**. Сейчас там простые SVG-заглушки.

| Файл | Промпт (добавь в конец: `cartoon-realistic 3D render, night farm, neon green beam, vibrant, no text`) |
|---|---|
| `m-classic.webp` | `A single flying saucer abducting a cow with a green tractor beam over a night farm field, big mothership glowing in the distance` |
| `m-chaos.webp` | `Chaotic scene: many cows raining from the sky, crates with glowing loot, several saucers bumping into each other, explosions of confetti` |
| `m-kotb.webp` | `One saucer with a huge golden crown-shaped super beam, other saucers chasing it, golden light rays` |
| `m-team.webp` | `Two teams of saucers facing each other: spotted black-and-white saucers vs horned brown saucers, split composition` |
| `m-sudden.webp` | `Intense red alarm lighting, a damaged saucer with sparks racing away, 90-second countdown mood, dramatic` |

## 3. Карточки карт — `assets/cards/map-*.webp`
Размер **960×540**.

| Файл | Промпт |
|---|---|
| `map-ice.webp` | `Frozen tundra at night under the aurora: icy lakes, snowy hills, pine trees, yaks and penguins, a flying saucer with a cyan beam, cartoon-realistic 3D render, no text` |
| `map-desert.webp` | `Desert at sunset turning to night: sand dunes, a canyon, an oasis with palm trees, cacti, camels, a flying saucer with an orange beam, sandstorm in the distance, cartoon-realistic 3D render, no text` |

## 4. Иконки (по желанию) — квадрат **512×512, прозрачный фон**
| Файл | Промпт |
|---|---|
| `assets/ui/milk.png` | `Game currency icon: a small glass milk bottle with a blue cap, glossy, cartoon 3D, transparent background` |
| `assets/ui/xenonite.png` | `Game premium currency icon: a glowing purple-cyan alien crystal, glossy, cartoon 3D, transparent background` |
| `assets/ui/league-bronze.png` … `league-space.png` (6 шт.) | `Game league badge shield, {bronze / silver / gold / platinum / diamond / cosmic purple} material, a small UFO emblem in the middle, glossy cartoon 3D, transparent background` |
| `assets/ui/shop.png` | `Game shop icon: a golden shopping bag with a small UFO sticker, glossy cartoon 3D, transparent background` |

## 5. Вертикальная заставка для телефона (по желанию) — `assets/menu-bg-portrait.webp`
Размер **1152×2048**. Та же сцена, что в `menu-bg.webp`, но вертикально: тарелка в верхней трети, корова в луче по центре, внизу тёмная трава (на неё лягут кнопки).
