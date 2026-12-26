# House Simulator

Design a low poly house in 3D and then walk through it in first person.

## Getting started

    pnpm install
    pnpm dev

Then open the address shown in the terminal. Run `pnpm test` to check the wall and collision logic.

## In the editor

* Pick an item on the left, then click in the scene to place it. Hold Shift to place several.
* Doors and windows snap to walls and cut their own openings.
* Click an item to select it, then drag it to move. Moving a room brings its furniture along.
* The editor is first person, like the viewer. Move with W A S D, turn with the left and right arrows and drag with the mouse to look around.
* Hold Space to fly up and Z to come down. Hold Shift to move faster.
* In resize mode (press 2), drag the round grips on the sides of an item. Only the side you drag moves.
* Press 1 to move, 2 to resize, 3 to rotate, or type exact sizes in the panel on the right.
* Press R to rotate 90 degrees, Delete to remove, Ctrl/Cmd + D to duplicate and Ctrl/Cmd + Z to undo.
* Each house is saved separately in the browser, under its own name. Changes are saved automatically, so there is no Save button.

* **+ Add house**: create a new house. You can start with empty land, the sample house, the Sky Forest apartment or a Japanese studio.
* **House** list: switch between your houses.
* **Duplicate**: copy the open house, so you can try another version of it.
* **Rename** and **Delete**: manage the open house. Deleting cannot be undone.
* **Export** and **Import**: keep copies as files. An imported file becomes a new house.

## Sky Forest apartment

Click **+ Add house** and choose **Sky Forest apartment** to load the layout traced from the SF3-1502 plan. Wall positions are close estimates, so please check real measurements before relying on them.

## Walking inside

Select **Walk inside** to switch modes without moving, then use W A S D or the arrow keys. Drag with the mouse to look around, hold Shift to run, and press Esc to return. The eye height starts at 1.6 m and can be changed in the top right corner, along with the field of view.

## Japanese studio

This 1K layout was traced from a real estate floor plan that has no measurements, so all sizes are estimates based on the 6.5 jo main room.
