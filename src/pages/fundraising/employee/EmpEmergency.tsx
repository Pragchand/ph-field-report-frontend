import EmployeeEvents from "../EmployeeEvents";


const EmpEmergency = () => {
	return (
		<EmployeeEvents
			event_type_name="Emergency Fundraising"
			event_type_slug="emergency-fundraising"
			// add_button_text="New Emergency Fundraising"
			// num_events_label="# of Events or People"
			// amount_per_unit_label="Expected Amount per person"
		/>
	);
};

export default EmpEmergency;
