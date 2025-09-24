import EmployeeEvents from "../EmployeeEvents";


const EmpDinners = () => {
	return (
		<EmployeeEvents
			event_type_name="Dinner"
			event_type_slug="fundraising-dinner"
			// num_events_label="# of Dinners"
			// amount_per_unit_label="Expected Amount per Person"
		/>
	);
};

export default EmpDinners;
