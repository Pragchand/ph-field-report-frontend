import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";	
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { AUTH_TOKEN_KEY, AUTH_USER_KEY } from "../../constants/storageKeys";
import axios from "axios";
import toast from "react-hot-toast";
import FeedbackDialog from "../../components/FeedbackDialog";
import VisibilityIcon from "@mui/icons-material/Visibility";
import NewEvent from "./NewEvent";
import { Link } from "react-router-dom";

interface EventsListProps {
	event_type_name: string;
	event_type_slug: string;
	num_events_label: string;
	amount_per_unit_label: string;
}

const EventsList = ({
	event_type_name,
	event_type_slug,
	num_events_label,
	amount_per_unit_label,
}: EventsListProps) => {
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<any[]>([]);
	const [filteredRows, setFilteredRows] = useState<any[]>([]);
	const [userRole, setUserRole] = useState<string>("");
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [feedbackOpen, setFeedbackOpen] = useState(false);
	const [selectedAssignmentId, setSelectedAssignmentId] = useState<number | null>(null);
	const [newEventOpen, setNewEventOpen] = useState(false);

	useEffect(() => {
		const fetchEvents = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				const role = localStorage.getItem(AUTH_USER_KEY);
				if (!token || !role) {
					localStorage.clear();
					window.location.href = "/";
					return;
				}


				setUserRole(role.toLowerCase());

				const response = await axios.get(
					`${import.meta.env.VITE_API_URL
					}/api/events?event_type_slug=${event_type_slug}`,
					{
						headers: {
							Authorization: `Bearer ${token}`,
						},
					}
				);

				const data = response.data.map((event: any) => ({
					...event,
					id: event.event_id,
					assigned_to:
						event.assignments[0]?.manager?.name || "Unassigned",
					region_name: event.region?.region_name || "N/A",
				}));

				setRows(data);
				setFilteredRows(data);
			} catch (error: any) {
				console.error("Failed to fetch events list:", error);
				toast.error("Failed to fetch events.");
			}
		};

		fetchEvents();
	}, [event_type_slug]);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.region_name.toLowerCase().includes(value) ||
				row.assigned_to.toLowerCase().includes(value) ||
				(row.notes && row.notes.toLowerCase().includes(value))
		);
		setFilteredRows(filtered);
	};

	return (
		<Box>
			<Box>
				<Box
					display="flex"
					justifyContent="space-between"
					alignItems="center"
					flexWrap="wrap"
					rowGap={2}
					mt={{ xs: 4, sm: 4 }}
					my={3}
				>
					<Box
						display="flex"
						alignItems="center"
						gap={1}
						// pr={4}
						mb={{ xs: 2, sm: 0 }}
					>
						<Typography
							variant="h5"
							fontWeight="bold"
							color="black"
						>
							{event_type_name} Events List
						</Typography>
					</Box>

					<Box
						display="flex"
						alignItems="center"
						gap={2}
						flexWrap="wrap"
					>
						<Box width={{ xs: "100%", sm: "280px", md: "320px" }}>
							<TextField
								placeholder="Search ..."
								value={search}
								onChange={handleSearch}
								fullWidth
								size="small"
								variant="outlined"
								slotProps={{
									input: {
										startAdornment: (
											<InputAdornment position="start">
												<SearchIcon/>
											</InputAdornment>
										),
									},
								}}
							/>
						</Box>

						{userRole === "manager" && (
							<Button
								variant="contained"
								onClick={() => setNewEventOpen(true)}
								sx={{
									backgroundColor: "#003f8a",
									fontWeight: 600,
									paddingY: 1,
									paddingX: 3,
									textTransform: "none",
									borderRadius: 5,
									"&:hover": {
										backgroundColor: "#002e6b",
									},
								}}
							>
								<Box className="inline-flex items-center justify-center gap-2">
									<AddIcon/>
									<Box>New</Box>
								</Box>
							</Button>
						)}
					</Box>
				</Box>

				<NewEvent 
					open={newEventOpen} 
					onClose={() => setNewEventOpen(false)} 
					defaultEventTypeName={event_type_name}
					defaultEventTypeSlug={event_type_slug}
				/>
				<Paper elevation={1} sx={{ borderRadius: 2, width: "100%", mt: 3, overflow: "auto" }}>
					<TableContainer>
						<Table>
							<TableHead>
								<TableRow sx={{ backgroundColor: "#eef2fb" }}>
									<TableCell>#</TableCell>
									{userRole === "admin" && <TableCell>Region</TableCell>}
									{/* <TableCell>Assigned By</TableCell> */}
									<TableCell>{num_events_label}</TableCell>
									<TableCell>{amount_per_unit_label}</TableCell>
									<TableCell>Expected Total Amount</TableCell>
									{userRole !== "employee" && <TableCell>Amount Raised</TableCell>}
									<TableCell colSpan={2} align="center">Actions</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{filteredRows.length > 0 ? (
									filteredRows.map((row, index) => (
										<TableRow key={row.id} sx={{ "&:hover": { backgroundColor: "#f9f9f9" } }}>
											<TableCell>{index + 1}</TableCell>
											{userRole === "admin" && <TableCell>{row.region_name}</TableCell>}
											{/* <TableCell>{row.assigned_to}</TableCell> */}
											<TableCell>{row.num_events_or_people}</TableCell>
											<TableCell>{row.expected_amount_per_unit}</TableCell>
											<TableCell>{row.total_expected_amount}</TableCell>
											{userRole !== "employee" && (
												<TableCell>{row.actual_amount_raised}</TableCell>
											)}
											<TableCell align="center">
												{userRole === "admin" || userRole === "manager" ? (
													<IconButton
														size="small"
														color="primary"
														component={Link}
														to={`/fundraising/events/${event_type_slug}/${row.id}`}
													>
														<VisibilityIcon />
													</IconButton>
												) : (
													<>
														<IconButton
															size="small"
															onClick={(event) => setAnchorEl(event.currentTarget)}
														>
															<MoreVertIcon />
														</IconButton>
														<Menu
															anchorEl={anchorEl}
															open={Boolean(anchorEl)}
															onClose={() => setAnchorEl(null)}
														>
															<MenuItem
																onClick={() => setAnchorEl(null)}
																component={Link}
																to={
																	userRole === "employee" && row.employee_assignments?.[0]?.assignment_id
																		? `/fundraising/events/${event_type_slug}/${row.id}?assignment_id=${row.employee_assignments[0].assignment_id}`
																		: `/fundraising/events/${event_type_slug}/${row.id}`
																}
															>
																View
															</MenuItem>


															{(userRole === "employee" || userRole === "volunteer") && (
																<MenuItem
																	onClick={() => {
																		setAnchorEl(null);
																		const employee_assignment_id =
																			row.employee_assignments?.[0]?.assignment_id;

																		if (employee_assignment_id) {
																			setSelectedAssignmentId(employee_assignment_id);
																			setFeedbackOpen(true);
																		} else {
																			console.warn("No employee assignment found for this row");
																		}
																	}}
																>
																	Add Feedback
																</MenuItem>
															)}
														</Menu>
													</>
												)}
											</TableCell>
										</TableRow>
									))
								) : (
									<TableRow>
										<TableCell colSpan={userRole !== "employee" ? 8 : 7} align="center">
											No events found
										</TableCell>
									</TableRow>
								)}
							</TableBody>
						</Table>
					</TableContainer>
				</Paper>
			</Box>
			<FeedbackDialog
				assignmentId={selectedAssignmentId ?? 0}
				open={feedbackOpen}
				onClose={() => {
					setFeedbackOpen(false);
					setSelectedAssignmentId(null);
				}}
			/>
		</Box>
	);
};

export default EventsList;
