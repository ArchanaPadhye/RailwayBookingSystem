Make this page as Home Page
Railway Booking Portal
Booking Page - Kafka Demo

displayfollowing information in table format
Columns
Select Region , trainNo , trainName , fromStation , toStation , travelDate , noOfSeats
Data
"North", "12345", "Express Train", "Station A", "Station B", "2026-12-15", 2
"South", "67890", "Local Train", "Station C", "Station D", "2026-12-16", 3
"East", "54321", "Superfast Train", "Station E", "Station F", "2026-12-17", 1
"West", "98765", "Passenger Train", "Station G", "Station H", "2026-12-18", 4

There is radio button for each row to select the train for booking.
When the user selects a train  following table below of this train table becomes active
This below table column with add row button at the end of the table.
Sr.No., Passenger name , Gender, Age
When a row is added in this table, the user can enter the passenger details.
There should be a "Submit Booking" button at the end of the passenger details table.
When the user clicks on the "Submit Booking" button, it should send the booking request to the backend application
 Backend endpoint /booking - POST endpoint to receive booking requests.

The backend application sends PNR . Show this PNR with a link where cliking on the link should
call /booking/{pnr} and navigate to  the booking details page and display the booking details.

