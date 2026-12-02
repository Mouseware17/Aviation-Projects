/* King Air B200 normal checklist (Section IV Normal Procedures, December 1994), as marked up:
   - red-circled items are omitted, with their subparts;
   - a green-circled subpart under a red item is kept as its own item (numbered e.g. 15b);
   - red-circled sections (Engine Starting (External Power), Normal Landing,
     Maximum Reverse Thrust Landing, Balked Landing) are omitted;
   - Takeoff, Engine Clearing, the partial preflight and Other Normal Procedures are left out by request.
   Item and action only. Line format: [indent][*] num  Item | ACTION
   Build: node king-air-350/tools/build_checklist_pdf.js king-air-200/checklist/ka200-checklist.js */
const path = require("path");

const sections = [
{ id: "before-start", t: "Before Engine Starting", groups: [["", `
4. Load and Baggage | CONFIRM SECURE
5. Weight and C.G. | CHECKED
7. Emergency Exit | CONFIRM SECURE AND UNLOCKED
8. Passenger Briefing | COMPLETE
9. Control Locks | CONFIRM REMOVED
10. Seats and Rudder Pedals | ADJUSTED
11. Seatbelts and Shoulder Harnesses | FASTENED
12. Oxygen System Ready | PULL ON
*13. Oxygen System Preflight Inspection | CONFIRM COMPLETE
14. Fuel Panel Circuit Breakers | IN
15b. Prop Sync Switch (if installed) | TYPE I – OFF; TYPE II – ON
17b. Parking Brake | CONFIRM SET
17c. Engine Ice Vane Switches | EXTEND
18. Avionics Panel Switches | AS REQUIRED
19d. Elevator, Aileron, and Rudder Trim Controls | SET
19e. Landing Gear Alternate Extension Handle | STOWED
20c. Cabin Pressure Switch | PRESS
20d. Rudder Boost Switch | ON
20f. Pressurization Controller | SET
23. Copilot's Subpanel | CHECK
24. Copilot's Circuit Breaker Panel | CHECK
*25. Pilot's Static Air Source | NORMAL
*28. Landing Gear Handle Lights | PRESS TO TEST
*29. Hydraulic Fluid Sensor (if installed) | TEST
30. Beacon | ON
31. DC Volt/Loadmeters | PRESS TO CHECK VOLTAGE
*32. Annunciators | TEST`]] },
{ id: "engine-start", t: "Engine Start", groups: [["Engine Starting (Battery)", `
1. Right Ignition and Engine Start | ON
2. Right Condition Lever (at 12% N1 or above) | LOW IDLE
3. ITT and N1 | MONITOR
5. Right Condition Lever | HIGH IDLE
6. Right Ignition and Engine Start (at 50% N1 or above) | OFF
7. Right Generator | RESET (HOLD 1 SEC), THEN ON
8. Right Generator | OFF
9. Left Ignition and Engine Start | ON
10. As Left N1 accelerates through 12%:
  a. Left Condition Lever | LOW IDLE
  b. Right Generator | ON
11. ITT and N1 | MONITOR
12. Left Oil Pressure | CHECK
13. Left Ignition and Engine Start (at 50% N1 or above) | OFF
14. DC Volt/Loadmeters | PRESS TO CHECK VOLTAGE
15. Left Generator | RESET (HOLD 1 SEC), THEN ON
16. Right Condition Lever | REDUCE TO LOW IDLE`]] },
{ id: "before-taxi", t: "Before Taxi", groups: [["", `
2. Inverter | SELECT NO. 1 OR NO. 2
3. Loadmeters | PARALLEL WITHIN 10%
4. Avionics Master | ON
5. EFIS Power (if installed) | ON
6. External Lights | AS REQUIRED
7. Cabin Lights | AS REQUIRED
8. Bleed Air Valves | OPEN OR ENVIR OFF – AS REQUIRED
9. Cabin Temp Mode | AUTO
10. Cabin Temperature | AS REQUIRED
11. Instruments | CHECK
13. Flight Controls | CHECK PROPER DIRECTION AND FREEDOM OF MOVEMENT
14. Flaps | CHECK AND SET
15. Brakes | RELEASED AND CHECKED`]] },
{ id: "before-takeoff", t: "Before Takeoff", groups: [["Runup", `
1. Avionics and Radar | CHECK
2. EFIS (if installed) | TEST
*4. Autopilot | CHECK
6. Trim Tabs | CONFIRM SET
9. Autofeather (if installed) | ARM
10. Propeller Feathering (Manual) | CHECK
12. Engine Ice Vanes | CHECK
14. Fuel Quantity, Flight and Engine Instruments | CHECK`], ["Final Items", `
1. Propeller Levers | CONFIRM FULL FORWARD
2. Flaps | CONFIRM SET
3. Trim | CONFIRM SET
4. Brake Deice (if installed) | OFF
5. Left and Right Bleed Air | OPEN
6. Aft Blower (if installed) | AS REQUIRED
7. Annunciators | EXTINGUISHED OR CONSIDERED
8. Ice Protection | ON, IF REQUIRED
9. Generator Load | CHECK
10. Engine Ice Vanes (if not required) | CONFIRM RETRACTED
11. External Lights | AS REQUIRED
12. Transponder | ON
13. V1, VR, V2, and Minimum Takeoff Power | CONFIRM`]] },
{ id: "climb", t: "Climb", groups: [["", `
1. Yaw Damp | ON
2. Climb Power | SET
3. Propellers | 1900 RPM
4. Prop Sync (if installed) | ON
5. Autofeather (if installed) | OFF
6. Engine Instruments | MONITOR
7. Cabin Sign | AS REQUIRED
8. Pressurization | CHECK
9. Aft Blower (if installed) | AS REQUIRED
10. Lights | AS REQUIRED`]] },
{ id: "cruise", t: "Cruise", groups: [["", `
1. Cruise Power | SET PER CRUISE POWER TABLES OR GRAPHS
2. Engine Instruments | MONITOR
3. Auxiliary Fuel Gages | MONITOR
4. Pressurization | MONITOR`]] },
{ id: "descent", t: "Descent", groups: [["", `
1. Pressurization | SET
2. Altimeter | SET
3. Cabin Sign | AS REQUIRED
4. Windshield Anti-ice | AS REQUIRED
5. Autofeather (if installed) | ARM
6. Fuel Balance | CHECK
7. Power | AS REQUIRED`]] },
{ id: "before-landing", t: "Before Landing", groups: [["", `
1. Approach Speed | CONFIRM
2. Pressurization | CHECK
3. Cabin Sign | NO SMOKE & FSB
4. Flaps | APPROACH
5. Landing Gear | DN
6. Lights | AS REQUIRED
7. Prop Sync (Type I) | OFF
8. Radar | AS REQUIRED
9. Surface Deice | CYCLE AS REQUIRED`]] },
{ id: "after-landing", t: "After Landing", groups: [["", `
1. Auto Ignition | OFF
2. Engine Ice Vanes | EXTEND
3. Lights | AS REQUIRED
4. Ice Protection | OFF
5. Transponder | STANDBY
6. Radar | STANDBY OR OFF
7. Trim Tabs | SET
8. Flaps | UP`]] },
{ id: "shutdown", t: "Shutdown and Securing", groups: [["", `
1. Parking Brake | SET
2. Standby Boost Pumps and Crossfeed | OFF
3. EFIS Power (if installed) | OFF
4. Avionics Master | OFF
5. Inverter | OFF
6. Autofeather (if installed) | OFF
7. Lights | OFF
8. Vent Blower | AUTO
9. Cabin Temp Mode | OFF
10. Aft Blower (if installed) | OFF
11. Radiant Heat (if installed) | OFF
12. Battery | CHARGED
13. ITT | STABILIZED AT MINIMUM TEMPERATURE FOR ONE MINUTE
14. Condition Levers | FUEL CUT OFF
15. Propeller Levers | FEATHER
16. DC Volt/Loadmeters | CHECK VOLTAGE
17. Overhead Panel Switches | OFF
18. Oxygen System Ready | PUSH OFF
19. Battery and Generator Switches (below 15% N1) | OFF
20. Control Locks | INSTALL
21. Emergency Exit | LOCKED
22. Electric Toilet (if installed) | SERVICE AS REQUIRED
23. Tiedowns and Chocks | AS REQUIRED
24. External Covers | AS REQUIRED
25. Propeller Locks | AS REQUIRED
26. Oil Quantity Check | AS REQUIRED`]] },
];

module.exports = {
  sections,
  /* page 1: on the ground before engine start through runup; page 2: flight through shutdown */
  pages: [["before-start", "engine-start", "before-taxi", "before-takeoff"], ["climb", "cruise", "descent", "before-landing", "after-landing", "shutdown"]],
  title: "King Air 200 · Normal Checklist",
  sub: "B200 · Section IV Normal Procedures<br>Before Engine Starting to Shutdown",
  foot: '<b class="mk">*</b> May be omitted at the pilot\'s discretion after the first flight of the day. Numbers follow the manual, so gaps mark omitted items; a number with a letter (e.g. 15b) is a sub-step kept on its own. Training aid only; the approved AFM checklist governs.',
  footer: "King Air 200 Normal Checklist · training aid only",
  out: path.join(__dirname, "ka200-normal-checklist.pdf"),
};
