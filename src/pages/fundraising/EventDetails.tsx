import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
	Box,
	Typography,
	Grid,
	CircularProgress,
	Card,
	CardContent,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	Paper,
	Button,
} from "@mui/material";
// import Sidebar from "../../layout/Sidebar";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import { jwtDecode } from "jwt-decode";
import AssignEmployeeForm from "../../components/AssignEmployeeForm";

interface EventDetailsData {
	event_id: number;
	region: { region_name: string };
	event_type: { event_type_name: string };
	num_events_or_people: number;
	expected_amount_per_unit: number;
	total_expected_amount: number;
	notes: string;
	event_details: { venue?: string; box_location?: string };
	assignments: Array<{ manager: { name: string } }>;
	monthly_schedules: Array<{ month_name: string; planned_value: number }>;
	employee_assignments: EmployeeAssignment[];
	actual_amount_raised?: number;
}

interface AssignedUser {
	id: number;
	name: string;
}

interface EmployeeAssignment {
	assignment_id: number;
	user_id: number;
	month_name: string;
	assigned_user: AssignedUser;
}

const EventDetails = () => {
	const { eventId } = useParams<{ eventId: string }>();
	const [event, setEvent] = useState<EventDetailsData | null>(null);
	const [loading, setLoading] = useState<boolean>(true);
	const [userRole, setUserRole] = useState<string | null>(null);
	const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

	useEffect(() => {
		const fetchEventDetails = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				if (!token) {
					localStorage.clear();
					window.location.href = "/";
					return;
				}

				const decodedToken: { role: string } = jwtDecode(token);
				setUserRole(decodedToken.role);

				const response = await axios.get(
					`${import.meta.env.VITE_API_URL}/api/events/${eventId}`,
					{
						headers: { Authorization: `Bearer ${token}` },
					}
				);
				setEvent(response.data);
			} catch (err: unknown) {
				console.error(err);
				if (err instanceof Error) {
					toast.error(`Failed to load data: ${err.message}`);
				} else {
					toast.error("An unexpected error occurred.");
				}
			} finally {
				setLoading(false);
			}
		};

		if (eventId) {
			fetchEventDetails();
		}
	}, [eventId]);

	if (loading) {
		return (
			<Box
				sx={{
					display: "flex",
					justifyContent: "center",
					alignItems: "center",
					minHeight: "100vh",
				}}
			>
				<CircularProgress />
			</Box>
		);
	}

	if (!event) {
		return (
			<Box sx={{ p: 4, ml: "260px" }}>
				<Typography color="error">
					Event not found or an error occurred.
				</Typography>
			</Box>
		);
	}

	return (
		<Box>
		{/* // <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#f5f5f5" }}> */}
			{/* <Sidebar /> */}
			{/* <Box
				sx={{
					flexGrow: 1,
					p: 4,
					ml: "260px",
				}}
			> */}
			<Box>
				<Typography
					variant="h4"
					gutterBottom
					sx={{ mb: 4, fontWeight: 600, mt: 4, }}
				>
					Event Details
				</Typography>

				<Grid container spacing={4}>
					{/* General Information Card */}
					<Grid size={{ xs: 12, md: 6 }}>
						<Card elevation={4} sx={{ minHeight:{xs: 200, sm: 200, md: 375, lg: 230, xl: 230} }}>
							<CardContent>
								<Typography variant="h6" gutterBottom>
									General Information
								</Typography>
								<Grid container spacing={1} sx={{ pl:1 }}>
									<Grid size={6}>
										<Typography fontWeight="bold">
											Event:
										</Typography>
									</Grid>
									<Grid size={6}>
										<Typography>
											{event.event_type.event_type_name}
										</Typography>
									</Grid>
									<Grid size={6}>
										<Typography fontWeight="bold">
											Region:
										</Typography>
									</Grid>
									<Grid size={6}>
										<Typography>
											{event.region.region_name}
										</Typography>
									</Grid>
									<Grid size={6}>
										<Typography fontWeight="bold">
											Manager:
										</Typography>
									</Grid>
									<Grid size={6}>
										<Typography>
											{event.assignments[0]?.manager
												.name || "N/A"}
										</Typography>
									</Grid>
									{event.event_details.venue && (
										<>
											<Grid size={6}>
												<Typography fontWeight="bold">
													Venue:
												</Typography>
											</Grid>
											<Grid size={6}>
												<Typography>
													{event.event_details.venue}
												</Typography>
											</Grid>
										</>
									)}
									{event.event_details.box_location && (
										<>
											<Grid size={6}>
												<Typography fontWeight="bold">
													Box Location:
												</Typography>
											</Grid>
											<Grid size={6}>
												<Typography>
													{
														event.event_details
															.box_location
													}
												</Typography>
											</Grid>
										</>
									)}
								</Grid>
							</CardContent>
						</Card>
					</Grid>

					{/* Financial Summary Card */}
					<Grid size={{ xs: 12, md: 6 }}>
						<Card elevation={4}  sx={{ minHeight: 230,}}>
							<CardContent>
								<Typography variant="h6" gutterBottom>
									Financial Summary
								</Typography>
								<Grid container spacing={1}  sx={{ pl:1 }}>
									<Grid size={6}>
										<Typography fontWeight="bold">
											Total # of Events/People:
										</Typography>
									</Grid>
									<Grid size={6}>
										<Typography>
											{event.num_events_or_people}
										</Typography>
									</Grid>
									<Grid size={6}>
										<Typography fontWeight="bold">
											Expected Amount per Unit:
										</Typography>
									</Grid>
									<Grid size={6}>
										<Typography>
											${event.expected_amount_per_unit}
										</Typography>
									</Grid>
									<Grid size={6}>
										<Typography fontWeight="bold">
											Total Expected Amount:
										</Typography>
									</Grid>
									<Grid size={6}>
										<Typography>
											${event.total_expected_amount}
										</Typography>
									</Grid>
									{/* Add the new 'Actual Amount Raised' field here */}
									<Grid size={6}>
										<Typography fontWeight="bold">
											Actual Amount Raised:
										</Typography>
									</Grid>
									<Grid size={6}>
										<Typography>
											$
											{event.actual_amount_raised ||
												"0"}
										</Typography>
									</Grid>
									<Grid size={6}>
										<Typography fontWeight="bold">
											Notes:
										</Typography>
									</Grid>
									<Grid size={6}>
										<Typography>
											{event.notes || "N/A"}
										</Typography>
									</Grid>
								</Grid>
							</CardContent>
						</Card>
					</Grid>

					{/* Monthly Schedule Table Card */}
					<Grid size={12}>
						<Card elevation={4}>
							<CardContent>
								<Typography variant="h6" gutterBottom>
									Monthly Schedule
								</Typography>
								<TableContainer component={Paper}>
									<Table>
										<TableHead>
											<TableRow
												sx={{ bgcolor: "#f0f0f0" }}
											>
												<TableCell
													sx={{ fontWeight: "bold" }}
												>
													Month
												</TableCell>
												<TableCell
													align="right"
													sx={{ fontWeight: "bold" }}
												>
													Planned Value
												</TableCell>
												<TableCell
													sx={{ fontWeight: "bold" }}
												>
													Assigned To
												</TableCell>{" "}
												{userRole === "manager" && (
													<TableCell
														align="center"
														sx={{
															fontWeight: "bold",
														}}
													>
														Actions
													</TableCell>
												)}
											</TableRow>
										</TableHead>
										<TableBody>
											{event.monthly_schedules.map(
												(schedule, index) => {
													const assignment =
														event.employee_assignments?.find(
															(assign) =>
																assign.month_name.toLowerCase() ===
																schedule.month_name.toLowerCase()
														);

													return (
														<TableRow key={index}>
															<TableCell>
																{
																	schedule.month_name
																}
															</TableCell>
															<TableCell align="right">
																{
																	schedule.planned_value
																}
															</TableCell>
															<TableCell>
																{assignment ? (
																	<Typography>
																		{
																			assignment
																				.assigned_user
																				.name
																		}
																	</Typography>
																) : (
																	<Typography
																		color="text.secondary"
																		fontStyle="italic"
																	>
																		Assignment
																		Pending
																	</Typography>
																)}
															</TableCell>
															{userRole ===
																"manager" && (
																<TableCell align="center">
																	<Button
																		variant="outlined"
																		size="small"
																		onClick={() =>
																			setSelectedMonth(
																				schedule.month_name
																			)
																		}
																		disabled={
																			!!assignment
																		}
																	>
																		{assignment
																			? "Reassign"
																			: "Assign"}
																	</Button>
																</TableCell>
															)}
														</TableRow>
													);
												}
											)}
										</TableBody>
									</Table>
								</TableContainer>
								{userRole === "manager" && selectedMonth && (
									<Box
										sx={{
											mt: 4,
											borderTop: "1px solid #e0e0e0",
											pt: 3,
										}}
									>
										<Typography variant="h6" gutterBottom>
											Assign Employee for {selectedMonth}
										</Typography>
										<AssignEmployeeForm
											eventId={Number(eventId)}
											monthName={selectedMonth}
										/>
									</Box>
								)}
							</CardContent>
						</Card>
					</Grid>
				</Grid>
			</Box>
		</Box>
	);
};

export default EventDetails;
