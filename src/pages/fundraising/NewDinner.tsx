import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";

import Sidebar from "../../layout/Sidebar";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

interface MonthlySchedule {
	month_name: string;
	planned_value: number;
}

interface EventData {
	region_id: number | null;
	num_events_or_people: number;
	expected_amount_per_unit: number;
	total_expected_amount: number;
	notes: string;
	manager_id: number | null;
	monthly_schedule: MonthlySchedule[];
	event_details: {
		venue: string;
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

const NewDinner = () => {
	const navigate = useNavigate();

	const [regions, setRegions] = useState([]);
	const [managers, setManagers] = useState([]);

	const [formData, setFormData] = useState<EventData>({
		region_id: null,
		num_events_or_people: 0,
		expected_amount_per_unit: 0,
		total_expected_amount: 0,
		notes: "",
		manager_id: null,
		monthly_schedule: [],
		event_details: {
			venue: "",
		},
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

				const regionsResponse = await axios.get(
					`${import.meta.env.VITE_API_URL}/api/regions`,
					{
						headers: { Authorization: `Bearer ${token}` },
					}
				);
				setRegions(regionsResponse.data);

				const managersResponse = await axios.get(
					`${import.meta.env.VITE_API_URL}/api/users/managers`,
					{
						headers: { Authorization: `Bearer ${token}` },
					}
				);
				setManagers(managersResponse.data);
			} catch (error) {
				console.error("Failed to fetch data:", error);
				toast.error("Failed to load form data.");
			}
		};

		fetchDropdownData();
	}, []);

	useEffect(() => {
		const total = formData.monthly_schedule.reduce(
			(sum, month) => sum + month.planned_value,
			0
		);
		setFormData((prev) => ({
			...prev,
			num_events_or_people: total,
		}));
	}, [formData.monthly_schedule]);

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

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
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

	const handleEventDetailsChange = (
		e: React.ChangeEvent<HTMLInputElement>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			event_details: { ...prev.event_details, [name]: value },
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

			const payload = {
				region_id: formData.region_id,
				event_type_name: "Fundraising Dinner",
				num_events_or_people: formData.num_events_or_people,
				expected_amount_per_unit: formData.expected_amount_per_unit,
				total_expected_amount: formData.total_expected_amount,
				notes: formData.notes,
				manager_id: formData.manager_id,
				monthly_schedule: formData.monthly_schedule,
				event_details: formData.event_details,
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

			toast.success("Dinner event created successfully!");
			navigate("/fundraising/dinners");
		} catch (error: any) {
			console.error(error);
			if (error.response?.data) {
				toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
			} else {
				toast.error("Failed to create dinner event.");
			}
		}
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
					New Dinner Event
				</Typography>
				<Paper
					elevation={4}
					sx={{ p: 4, borderRadius: 4, width: 800, m: 4 }}
				>
					<form onSubmit={handleSubmit}>
						<Grid container spacing={4}>
							{/* Region and Manager Selects */}
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									select
									fullWidth
									label="Select Region"
									name="region_id"
									value={formData.region_id || ""}
									onChange={handleChange}
									required
								>
									{regions.map((region: any) => (
										<MenuItem
											key={region.region_id}
											value={region.region_id}
										>
											{region.region_name}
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
									onChange={handleChange}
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

							{/* Main Event Data Fields */}
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Number of Dinners"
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
									label="Expected Amount per Dinner"
									name="expected_amount_per_unit"
									type="number"
									value={formData.expected_amount_per_unit}
									onChange={handleChange}
									required
								/>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Total Expected Amount"
									name="total_expected_amount"
									type="number"
									value={formData.total_expected_amount}
									onChange={handleChange}
									required
								/>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Venue"
									name="venue"
									value={formData.event_details.venue}
									onChange={handleEventDetailsChange}
								/>
							</Grid>

							{/* Monthly Schedule Inputs */}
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
														)?.planned_value || ""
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
									onChange={handleChange}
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
								Create Dinner Event
							</Button>
						</Box>
					</form>
				</Paper>
			</Box>
		</Box>
	);
};

export default NewDinner;
