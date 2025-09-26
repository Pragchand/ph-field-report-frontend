import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import CircularProgress from "@mui/material/CircularProgress";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import { jwtDecode } from "jwt-decode";
import AssignEmployeeForm from "../../components/AssignEmployeeForm";
import { format } from "date-fns";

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
	const [feedbacks, setFeedbacks] = useState<any[]>([]);
	const [feedbackLoading, setFeedbackLoading] = useState(false);
	const [visibleUser, setVisibleUser] = useState<AssignedUser | null>(null);
	const [openFeedbackModal, setOpenFeedbackModal] = useState(false);
	const [openFilesModal, setOpenFilesModal] = useState(false);
	const [selectedFiles, setSelectedFiles] = useState<any[]>([]);
	const [modalOpen, setModalOpen] = useState(false);

	const handleOpenModal = (monthName: string) => {
		setSelectedMonth(monthName);
		setModalOpen(true);
	};

	const handleCloseModal = () => {
		setModalOpen(false);
		setSelectedMonth(null);
	};

	const fetchFeedbacks = async (assignmentId: number) => {
		try {
			setFeedbackLoading(true);
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			if (!token) {
				localStorage.clear();
				window.location.href = "/";
				return;
			}

			const response = await axios.get(
				`${
					import.meta.env.VITE_API_URL
				}/api/employee-feedbacks/assignment/${assignmentId}`,
				{
					headers: { Authorization: `Bearer ${token}` },
				}
			);

			setFeedbacks(response.data);
			setOpenFeedbackModal(true);
		} catch (err) {
			console.error(err);
			toast.error("No feedbacks added.");
		} finally {
			setFeedbackLoading(false);
		}
	};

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
			<Box>
				<Typography
					variant="h4"
					gutterBottom
					sx={{ mb: 4, fontWeight: 600, mt: 4 }}
				>
					Event Details
				</Typography>

				<Grid container spacing={4}>
					{/* General Information Card */}
					<Grid size={{ xs: 12, md: 6 }}>
						<Card
							elevation={4}
							sx={{
								minHeight: {
									xs: 200,
									sm: 200,
									md: 375,
									lg: 230,
									xl: 230,
								},
							}}
						>
							<CardContent>
								<Typography variant="h6" gutterBottom>
									General Information
								</Typography>
								<Grid container spacing={1} sx={{ pl: 1 }}>
									<Grid size={3}>
										<Typography fontWeight="bold">
											Event:
										</Typography>
									</Grid>
									<Grid size={9}>
										<Typography>
											{event.event_type.event_type_name}
										</Typography>
									</Grid>
									<Grid size={3}>
										<Typography fontWeight="bold">
											Notes:
										</Typography>
									</Grid>
									<Grid size={9}>
										<Typography>
											{event.notes || "N/A"}
										</Typography>
									</Grid>
									{userRole === "admin" && (
										<Grid size={6}>
											<Typography fontWeight="bold">
												Region:
											</Typography>
										</Grid>
									)}
									{userRole === "admin" && (
										<Grid size={6}>
											<Typography>
												{event.region.region_name}
											</Typography>
										</Grid>
									)}
									{userRole !== "manager" && (
										<Grid size={6}>
											<Typography fontWeight="bold">
												Manager:
											</Typography>
										</Grid>
									)}
									{userRole !== "manager" && (
										<Grid size={6}>
											<Typography>
												{event.assignments[0]?.manager
													.name || "N/A"}
											</Typography>
										</Grid>
									)}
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
						<Card elevation={4} sx={{ minHeight: 230 }}>
							<CardContent>
								<Typography variant="h6" gutterBottom>
									Financial Summary
								</Typography>
								<Grid container spacing={1} sx={{ pl: 1 }}>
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
									<Grid size={6}>
										<Typography fontWeight="bold">
											Actual Amount Raised:
										</Typography>
									</Grid>
									<Grid size={6}>
										<Typography>
											${event.actual_amount_raised || "0"}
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
												{(userRole === "manager" ||
													userRole === "admin") && (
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
															<TableCell align="center">
																{userRole ===
																	"manager" && (
																	<Button
																		variant="outlined"
																		size="small"
																		onClick={() => handleOpenModal(schedule.month_name)}
																		disabled={
																			!!assignment
																		}
																	>
																		{assignment
																			? "Reassign"
																			: "Assign"}
																	</Button>
																)}
																{(userRole ===
																	"manager" ||
																	userRole ===
																		"admin") && (
																	<Button
																		variant="contained"
																		size="small"
																		color="primary"
																		onClick={() => {
																			if (
																				assignment
																			) {
																				setVisibleUser(
																					assignment.assigned_user
																				);
																				fetchFeedbacks(
																					assignment.assignment_id
																				);
																			} else {
																				toast.error(
																					"No user assigned to this month."
																				);
																			}
																		}}
																		sx={{
																			ml: 2,
																		}}
																	>
																		Feedbacks
																	</Button>
																)}
															</TableCell>
														</TableRow>
													);
												}
											)}
										</TableBody>
									</Table>
								</TableContainer>
								{userRole === "manager" && selectedMonth && (
									<AssignEmployeeForm
										open={modalOpen}
										onClose={handleCloseModal}
										eventId={Number(eventId)}
										months={event.monthly_schedules}
									/>
								)}
							</CardContent>
						</Card>
					</Grid>
				</Grid>
			</Box>
			<Dialog
				open={openFeedbackModal}
				onClose={() => setOpenFeedbackModal(false)}
				maxWidth="lg"
				fullWidth
			>
				<DialogTitle>Feedbacks for {visibleUser?.name}</DialogTitle>
				<DialogContent dividers>
					{feedbackLoading ? (
						<Box
							display="flex"
							justifyContent="center"
							alignItems="center"
							minHeight={150}
						>
							<CircularProgress />
						</Box>
					) : feedbacks.length > 0 ? (
						<TableContainer component={Paper}>
							<Table>
								<TableHead>
									<TableRow sx={{ bgcolor: "#f0f0f0" }}>
										<TableCell>Event Started</TableCell>
										<TableCell>Event Ended</TableCell>
										<TableCell>Notes</TableCell>
										{/* <TableCell>Status</TableCell> */}
										<TableCell>Attendance</TableCell>
										<TableCell>Amount Raised</TableCell>
										<TableCell>Attachments</TableCell>
									</TableRow>
								</TableHead>
								<TableBody>
									{feedbacks.map((fb, index) => (
										<TableRow key={index}>
											<TableCell>
												{fb.start_date
													? format(
															new Date(
																fb.start_date
															),
															"dd-MMM-yyyy hh:mm a"
													  )
													: "-"}
											</TableCell>
											<TableCell>
												{fb.end_date
													? format(
															new Date(
																fb.end_date
															),
															"dd-MMM-yyyy hh:mm a"
													  )
													: "-"}
											</TableCell>
											<TableCell>
												{fb.notes || "No notes added."}
											</TableCell>
											<TableCell>
												{fb.attendees_estimate || 0}
											</TableCell>
											<TableCell>{fb.amount}</TableCell>
											<TableCell>
												<Button
													size="small"
													onClick={() => {
														setSelectedFiles(
															fb.files || []
														);
														setOpenFilesModal(true);
													}}
												>
													{fb.files?.length || 0}
												</Button>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TableContainer>
					) : (
						<Typography>
							No feedback found for this user.
						</Typography>
					)}
				</DialogContent>
				<DialogActions>
					<Button onClick={() => setOpenFeedbackModal(false)}>
						Close
					</Button>
				</DialogActions>
			</Dialog>
			<Dialog
				open={openFilesModal}
				onClose={() => setOpenFilesModal(false)}
				maxWidth="md"
				fullWidth
			>
				<DialogTitle>Attached Files</DialogTitle>
				<DialogContent dividers>
					{selectedFiles.length > 0 ? (
						<TableContainer component={Paper}>
							<Table>
								<TableHead>
									<TableRow sx={{ bgcolor: "#f0f0f0" }}>
										<TableCell>#</TableCell>
										<TableCell>File</TableCell>
										<TableCell>Type</TableCell>
									</TableRow>
								</TableHead>
								<TableBody>
									{selectedFiles.map((file, idx) => (
										<TableRow key={file.id || idx}>
											<TableCell>{idx + 1}</TableCell>
											<TableCell>
												<Button
													href={`${
														import.meta.env
															.VITE_API_URL
													}${file.file_url}`}
													target="_blank"
													size="small"
												>
													{file.file_name
														? file.file_name.replace(
																/\.[^/.]+$/,
																""
														  )
														: "-"}
												</Button>
											</TableCell>
											<TableCell>
												{file.file_extension
													? file.file_extension
															.replace(".", "")
															.toUpperCase()
													: "-"}
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TableContainer>
					) : (
						<Typography>No files available.</Typography>
					)}
				</DialogContent>
				<DialogActions>
					<Button onClick={() => setOpenFilesModal(false)}>
						Close
					</Button>
				</DialogActions>
			</Dialog>
		</Box>
	);
};

export default EventDetails;
