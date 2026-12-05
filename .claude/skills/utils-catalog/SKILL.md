---
name: utils-catalog
description: Catalog of the shared helpers in apps/host/src/utils, hooks and services (Animation, GameEngine, UtilsTouch, useTouch, useDebounce, Promises, ...). Use before writing any helper, hook, timer, touch handling or animation, to reuse an existing one instead of writing a new one.
---

# Utils catalog

Check here before writing a helper. Read the file for its full props. If a helper almost fits, use it and add what's missing in the app; don't write a parallel version.

## Utils

`apps/host/src/utils/`, imported as `@src/utils/<File>`.

| File         | Export                                                 | Use for                                                                               |
| :----------- | :----------------------------------------------------- | :------------------------------------------------------------------------------------ |
| `GameEngine` | `GameEngine`                                           | Canvas and game loop (see the `games` skill)                                          |
| `Animation`  | `Animation`, `AnimationLooper`                         | Animating numbers over time along routes, with timing and callbacks                   |
| `Touch`      | `UtilsTouch.listenToTouches`                           | Touch and mouse input in plain classes; returns a cleanup function                    |
| `Canvas`     | `UtilsCanvas`, `drawCube`, `hex2rgba`                  | Rounded rectangles, pixels and image data, cubes, hex colors with alpha (`#rrggbbaa`) |
| `Image`      | `UtilsImage.getImage`                                  | Creating an image element from a url, to draw on a canvas                             |
| `Path`       | `UtilsPath.findPath`, `UtilsPath.findClosestXYOfValue` | Path finding on a grid                                                                |
| `Random`     | `getRandomNumber`                                      | Random integer, min and max included                                                  |
| `UniqueId`   | `getUniqueId`                                          | Random id string                                                                      |
| `Date`       | default export, `getTimeBetweenDates`                  | Difference between two dates, as a total in each unit                                 |
| `Search`     | `Search.fuzzySearch`                                   | Fuzzy text search, returns the matched positions                                      |
| `Replace`    | `replaceString`, `replaceStringReact`                  | Replacing parts of a text with React nodes                                            |
| `Sha`        | `sha256`                                               | SHA-256 hash as hex                                                                   |
| `Dom`        | `getElementPositionRelativeToParent`, `moveElement`    | Element position inside a parent, animating an element to another one's place         |
| `Device`     | `Device.getDeviceInfo`, `Device.prevent...`            | Device and browser info, blocking double tap zoom, context menu and right click       |
| `Debug`      | `Debug.showElmDetailsOnHoover`                         | Logging element sizes on hover, for debugging only                                    |
| `Terminal`   | `log`                                                  | Colored logs in Node scripts                                                          |

## Hooks

`apps/host/src/hooks/`, imported as `@src/hooks/<File>`.

| File                | Hook                | Use for                                                                   |
| :------------------ | :------------------ | :------------------------------------------------------------------------ |
| `UseTouch`          | `useTouch`          | Press, move, release and long press on an element in a component          |
| `UseAnimation`      | `useAnimation`      | Playing `show`, `hide`, `appear` or `disappear` on an element             |
| `UseAnimationFrame` | `useAnimationFrame` | Re-rendering a component on every frame, with the time since the last one |
| `UseTimeout`        | `useTimeout`        | Timeout with `start` and `stop`, cleared on unmount                       |
| `UseInterval`       | `useInterval`       | Interval with `start` and `stop`, cleared on unmount                      |
| `UseDebounce`       | `useDebounce`       | Debounced value                                                           |
| `UseStateDelay`     | `useStateDelay`     | State that is set after a delay                                           |
| `UseWebSocket`      | `useWebSocket`      | WebSocket connection, closed on unmount                                   |
| `useMicrophone`     | `useMicrophone`     | Microphone volume                                                         |

## Services

`apps/host/src/services/`, imported as `@src/services/<File>`.

| File       | Export                 | Use for                   |
| :--------- | :--------------------- | :------------------------ |
| `Promises` | `Promises.sleep`       | Waiting in async code     |
| `Files`    | `Files.downloadImages` | Preloading images         |
| `Ip`       | `getPublicIPv6Address` | The user's public address |
| `Offline`  | `Offline.register`     | Opening the app offline   |

## Which one

- Touch input: `useTouch` in a component, `UtilsTouch` in a class
- Animation: `useAnimation` to show or hide an element, `Animation` for values that change over time, `useAnimationFrame` when a component must render every frame

## New shared helper

Add it to `src/utils/`, `src/hooks/` or `src/services/` only when a second place needs it, and add it to this catalog. Otherwise keep it next to the code that uses it.
