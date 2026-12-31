# Body plan

A personal trainer and physio in one web app. Set a goal, activities, days and sore spots, and it builds a multi-week plan that adapts as you log sessions and pain.

- **Physio check**: guided questions give an opinion on the likely tendon, muscle, joint, ligament or bone, across several linked injuries.
- **3D body**: surface, deep and deepest muscles, bones and ligaments, with sore spots marked.
- **Exercise demos**: the 3D model performs about 125 movements.
- **Workout mode**: one exercise at a time with demo, set counter and timers. Logs the session when you finish.
- **Weekly retest and flare-ups**: repeated movement tests and a 48-hour plan adjust the weeks ahead.
- **Summary for a physio**: one page to print or copy.
- **Safety rules**: broken bones and complete tears stay unloaded until a professional has cleared them.
- **Two languages**: Norwegian when the device is set to Norwegian, English otherwise. The switch is at the bottom of every page.

This is general guidance for adults, not a diagnosis or medical advice.

## Run it

Static files with no build step:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>. Plans are stored in the browser only (`localStorage`). There is no server and no tracking.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Screens and saving |
| `lang.js`, `no.js` | Language choice and the Norwegian word list |
| `engine.js` | Training planner |
| `physio.js` | Causes, questions, rehab and links between injuries |
| `anatomy.js` | Muscles, ligaments and load per exercise |
| `body3d.js`, `body3d.json` | 3D viewer and geometry |
| `move3d.js`, `moves.js` | Joints and exercise movements |

## Credits

- Anatomy: BodyParts3D, © The Database Center for Life Science, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Simplified, recoloured, and reshaped for the female version.
- Female head and knee ligaments: Human Reference Atlas (HuBMAP), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Fitted to the model above.
- [three.js](https://threejs.org) r160, MIT licence.
