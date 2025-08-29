import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
	Box,
	TextField,
	Grid,
	Paper,
	MenuItem,
	Button,
	Typography,
	Checkbox,
	FormControlLabel,
} from "@mui/material";
import Sidebar from "../../layout/Sidebar";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

interface MonthlySchedule {
	month_name: string;
	planned_value: number;
}

interface EventType {
	event_type_id: number;
	event_type_name: string;
	event_type_slug: string;
}

interface EventData {
	event_type_name: string;
	num_events_or_people: number;
	expected_amount_per_unit: number;
	total_expected_amount: number;
	notes: string;
	manager_id: number | null;
	region_id: number | null;
	region_name?: string;
	monthly_schedule: MonthlySchedule[];
	event_details: {
		venue?: string;
		box_location?: string;
		date?: string;
		contact_person?: string;
		contact?: string;
	};
}

const months = [
	"Jan",
	"Feb",
	"Mar",
	"April",
	"May",
	"June",
	"July",
	"Aug",
	"Sept",
	"Oct",
	"Nov",
	"Dec",
];

const NewEvent = () => {
	const navigate = useNavigate();

	const [regions, setRegions] = useState([]);
	const [managers, setManagers] = useState([]);
	const [eventTypes, setEventTypes] = useState<EventType[]>([]);

	const [formData, setFormData] = useState<EventData>({
		event_type_name: "",
		region_id: null,
		num_events_or_people: 0,
		expected_amount_per_unit: 0,
		total_expected_amount: 0,
		notes: "",
		manager_id: null,
		monthly_schedule: [],
		event_details: {},
	});

	const [selectedMonths, setSelectedMonths] = useState<string[]>([]);

	useEffect(() => {
		const fetchDropdownData = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				if (!token) {
					localStorage.clear();
					window.location.href = "/";
					return;
				}

				const [regionsResponse, managersResponse, eventTypesResponse] =
					await Promise.all([
						axios.get(
							`${import.meta.env.VITE_API_URL}/api/regions`,
							{
								headers: { Authorization: `Bearer ${token}` },
							}
						),
						axios.get(
							`${
								import.meta.env.VITE_API_URL
							}/api/users/managers`,
							{
								headers: { Authorization: `Bearer ${token}` },
							}
						),
						axios.get(
							`${import.meta.env.VITE_API_URL}/api/events/types`,
							{
								headers: { Authorization: `Bearer ${token}` },
							}
						),
					]);

				setRegions(regionsResponse.data);
				console.log(regions);
				setManagers(managersResponse.data);
				setEventTypes(eventTypesResponse.data);
			} catch (error) {
				console.error("Failed to fetch data:", error);
				toast.error("Failed to load form data.");
			}
		};

		fetchDropdownData();
	}, []);

	useEffect(() => {
		const totalEvents = formData.monthly_schedule.reduce(
			(sum, month) => sum + month.planned_value,
			0
		);
		const totalAmount = totalEvents * formData.expected_amount_per_unit;

		setFormData((prev) => ({
			...prev,
			num_events_or_people: totalEvents,
			total_expected_amount: totalAmount,
		}));
	}, [formData.monthly_schedule, formData.expected_amount_per_unit]);

	const handleMonthCheckboxChange = (
		e: React.ChangeEvent<HTMLInputElement>
	) => {
		const month = e.target.name;
		if (e.target.checked) {
			setSelectedMonths((prev) => [...prev, month]);
			setFormData((prev) => ({
				...prev,
				monthly_schedule: [
					...prev.monthly_schedule,
					{ month_name: month, planned_value: 0 },
				],
			}));
		} else {
			setSelectedMonths((prev) => prev.filter((m) => m !== month));
			setFormData((prev) => ({
				...prev,
				monthly_schedule: prev.monthly_schedule.filter(
					(m) => m.month_name !== month
				),
			}));
		}
	};

	const handleMainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]: [
				"expected_amount_per_unit",
				"region_id",
				"manager_id",
			].includes(name)
				? Number(value)
				: value,
		}));
	};

	const handleEventDetailsChange = (
		e: React.ChangeEvent<HTMLInputElement>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			event_details: { ...prev.event_details, [name]: value },
		}));
	};

	const handleMonthlyChange = (
		e: React.ChangeEvent<HTMLInputElement>,
		monthName: string
	) => {
		const value = parseInt(e.target.value) || 0;
		setFormData((prev) => ({
			...prev,
			monthly_schedule: prev.monthly_schedule.map((month) =>
				month.month_name === monthName
					? { ...month, planned_value: value }
					: month
			),
		}));
	};

	const handleManagerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const managerId = Number(e.target.value);
		const selectedManager: any = managers.find(
			(m: any) => m.id === managerId
		);

		setFormData((prev) => ({
			...prev,
			manager_id: managerId,
			region_id: selectedManager ? selectedManager.region_id : null,
			region_name: selectedManager ? selectedManager.region_name : "",
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			if (!token) {
				localStorage.clear();
				window.location.href = "/";
				return;
			}

			const selectedEventType = eventTypes.find(
				(type) => type.event_type_name === formData.event_type_name
			);

			const payload = {
				...formData,
				event_type_slug: selectedEventType?.event_type_slug,
			};

			await axios.post(
				`${import.meta.env.VITE_API_URL}/api/events`,
				payload,
				{
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "application/json",
					},
				}
			);

			toast.success("Event created successfully!");
			navigate(
				`/fundraising/events/${formData.event_type_name
					.toLowerCase()
					.replace(/\s/g, "-")}`
			);
		} catch (error: any) {
			console.error(error);
			if (error.response?.data) {
				toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
			} else {
				toast.error("Failed to create event.");
			}
		}
	};

	const getExtraFields = () => {
		if (formData.event_type_name === "Fundraising Dinner") {
			return (
				<Grid size={{ xs: 12, sm: 6 }}>
					<TextField
						fullWidth
						label="Venue"
						name="venue"
						value={formData.event_details.venue || ""}
						onChange={handleEventDetailsChange}
					/>
				</Grid>
			);
		} else if (formData.event_type_name === "Donation Box") {
			return (
				<Grid size={{ xs: 12, sm: 6 }}>
					<TextField
						fullWidth
						label="Box Location"
						name="box_location"
						value={formData.event_details.box_location || ""}
						onChange={handleEventDetailsChange}
					/>
				</Grid>
			);
		}
		return null;
	};

	return (
		<Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5", display: "flex" }}>
			<Sidebar />

			<Box
				sx={{
					bgcolor: "#f5f5f5",
					position: "absolute",
					top: 0,
					right: 0,
					left: "260px",
					minHeight: "100vh",
					p: 2,
				}}
			>
				<Typography variant="h4" gutterBottom sx={{ mb: 2, mt: 4 }}>
					New Event
				</Typography>
				<Paper
					elevation={4}
					sx={{ p: 4, borderRadius: 4, width: 800, m: 4 }}
				>
					<form onSubmit={handleSubmit}>
						<Grid container spacing={4}>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									select
									fullWidth
									label="Event Type"
									name="event_type_name"
									value={formData.event_type_name}
									onChange={handleMainChange}
									required
								>
									{eventTypes.map((eventType: any) => (
										<MenuItem
											key={eventType.event_type_id}
											value={eventType.event_type_name}
										>
											{eventType.event_type_name}
										</MenuItem>
									))}
								</TextField>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									select
									fullWidth
									label="Assign To"
									name="manager_id"
									value={formData.manager_id || ""}
									onChange={handleManagerChange}
									required
								>
									{managers.map((manager: any) => (
										<MenuItem
											key={manager.id}
											value={manager.id}
										>
											{manager.name}{" "}
										</MenuItem>
									))}
								</TextField>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Region"
									name="region_id"
									value={formData.region_name || ""}
									slotProps={{
										input: {
											readOnly: true,
										},
									}}
								/>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Total Number of events or people"
									name="num_events_or_people"
									type="number"
									value={formData.num_events_or_people}
									slotProps={{
										input: {
											readOnly: true,
										},
									}}
								/>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Expected $/event/person"
									name="expected_amount_per_unit"
									type="number"
									value={formData.expected_amount_per_unit}
									onChange={handleMainChange}
									required
								/>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Total Amount Expected"
									name="total_expected_amount"
									type="number"
									value={formData.total_expected_amount}
									slotProps={{
										input: {
											readOnly: true,
										},
									}}
								/>
							</Grid>

							{/* Render extra fields based on selected event type */}
							{getExtraFields()}

							<Grid size={12}>
								<Typography variant="h6" gutterBottom>
									Schedule
								</Typography>
								<Grid container spacing={2}>
									{months.map((month) => (
										<Grid size={2} key={month}>
											<FormControlLabel
												control={
													<Checkbox
														checked={selectedMonths.includes(
															month
														)}
														onChange={
															handleMonthCheckboxChange
														}
														name={month}
													/>
												}
												label={month}
											/>
											{selectedMonths.includes(month) && (
												<TextField
													fullWidth
													label="Value"
													type="number"
													value={
														formData.monthly_schedule.find(
															(m) =>
																m.month_name ===
																month
														)?.planned_value ?? ""
													}
													onChange={(e) =>
														handleMonthlyChange(
															e as React.ChangeEvent<HTMLInputElement>,
															month
														)
													}
												/>
											)}
										</Grid>
									))}
								</Grid>
							</Grid>
							<Grid size={12}>
								<TextField
									fullWidth
									label="Notes"
									name="notes"
									multiline
									rows={4}
									value={formData.notes}
									onChange={handleMainChange}
								/>
							</Grid>
						</Grid>

						<Box
							sx={{
								display: "flex",
								justifyContent: "flex-end",
								gap: 2,
								mt: 4,
							}}
						>
							<Button
								variant="contained"
								onClick={() => navigate(-1)}
								sx={{
									backgroundColor: "#e9ecef",
									color: "#003f8a",
									fontWeight: 600,
									paddingY: 1,
									paddingX: 3,
									textTransform: "none",
									borderRadius: 5,
									"&:hover": { backgroundColor: "#ced4da" },
								}}
							>
								Cancel
							</Button>
							<Button
								variant="contained"
								type="submit"
								sx={{
									backgroundColor: "#003f8a",
									fontWeight: 600,
									paddingY: 1,
									paddingX: 3,
									textTransform: "none",
									borderRadius: 5,
									"&:hover": { backgroundColor: "#002e6b" },
								}}
							>
								Create Event
							</Button>
						</Box>
					</form>
				</Paper>
			</Box>
		</Box>
	);
};

export default NewEvent;
