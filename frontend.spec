Create a react application 'Railway Booking Portal' that connects to backend application

Home screen Train Information
This page connects to backend application and fetches the train information from the database and displays it in a table format.
The table should have the following columns:
zone , Train number , Train name, Source station, Destination station
Train name has a link to the train details page. When the user clicks on the train name, it should navigate to the train details page and display the following information:

Train Details Page
The train details page should display the following information:
- Train number
- Train name
- Source station
- Destination station
- Departure time
- Arrival time
- datepickers for selecting the date of travel
Once date is picked , the user can click on a "Check Availability" button to fetch the available seats for that train on the selected date.
The available seats should be displayed in a table format with the following columns:
Class, Available Seats, Fare
If the available seats are displayed there is 'Book Now' button displayed next to each class. When the user clicks on the 'book now' button, it should navigate to the booking page and display the following information:

Booking Page
