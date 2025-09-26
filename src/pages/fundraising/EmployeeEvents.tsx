import React, { useEffect, useState, useCallback } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import SearchIcon from "@mui/icons-material/Search";
import { Link as RouterLink } from "react-router-dom";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import axios from "axios";
import toast from "react-hot-toast";
import FeedbackDialog from "../../components/FeedbackDialog";

interface EmployeeEventRow {
	id: number;
	event_name: string;
	month: string;
	planned_value: number;
	expected_amount_per_unit: number;
	total_expected_amount: number;
	actual_amount: number;
	status: string;
}

interface EmployeeEventsProps {
	event_type_name: string;
	event_type_slug: string;
}

const RoleBadge = ({ role }: { role?: string }) => {
	if (!role) return null;
	const formatted =
		role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();

	let roleStyles = "";
	switch (role.toLowerCase()) {
		case "cancelled":
			roleStyles = "bg-red-50 text-red-700 hover:bg-red-200";
			break;
		case "pending":
			roleStyles = "bg-blue-50 text-blue-700 hover:bg-blue-200";
			break;
		case "completed":
			roleStyles = "bg-green-50 text-green-700 hover:bg-green-200";
			break;
		case "in_progress":
			roleStyles = "bg-yellow-50 text-yellow-700 hover:bg-yellow-200";
			break;
		default:
			roleStyles = "bg-gray-100 text-gray-600 hover:bg-gray-200";
	}

	return (
		<Typography
			fontWeight={600}
			fontSize={"0.75rem"}
			className={`inline-flex items-center rounded-full border px-2.5 py-0.5 capitalize transition-colors border-transparent ${roleStyles}`}
		>
			{formatted}
		</Typography>
	);
};

const EmployeeEvents: React.FC<EmployeeEventsProps> = ({
	event_type_name,
	event_type_slug,
}) => {
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<EmployeeEventRow[]>([]);
	const [filteredRows, setFilteredRows] = useState<EmployeeEventRow[]>([]);

	const [feedbackOpen, setFeedbackOpen] = useState(false);
	const [selectedAssignmentId, setSelectedAssignmentId] = useState<
		number | null
	>(null);

	const fetchEmployeeEvents = useCallback(async () => {
		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			if (!token) {
				localStorage.clear();
				window.location.href = "/";
				return;
			}

			const response = await axios.get(
				`${
					import.meta.env.VITE_API_URL
				}/api/employee-assignments?event_type_slug=${event_type_slug}`,
				{
					headers: { Authorization: `Bearer ${token}` },
				}
			);

			const data: EmployeeEventRow[] = response.data.map(
				(assignment: any) => ({
					id: assignment.assignment_id,
					event_name: assignment.event_name,
					month: assignment.month_name,
					planned_value: assignment.planned_value,
					expected_amount_per_unit:
						assignment.expected_amount_per_unit ?? 0,
					total_expected_amount:
						assignment.total_expected_amount ?? 0,
					actual_amount: assignment.actual_amount ?? 0,
					status: assignment.status ?? "pending",
				})
			);

			setRows(data);
			setFilteredRows(data);
		} catch (error) {
			console.error("Failed to fetch employee assignments:", error);
			toast.error("Failed to fetch your assigned events.");
		}
	}, []);

	useEffect(() => {
		fetchEmployeeEvents();
	}, [fetchEmployeeEvents]);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.event_name.toLowerCase().includes(value) ||
				row.month.toLowerCase().includes(value)
		);
		setFilteredRows(filtered);
	};

	const columns: GridColDef<EmployeeEventRow>[] = [
		{ field: "event_name", headerName: "Event Name", flex: 1.5 },
		{ field: "month", headerName: "Month", flex: 1 },
		{
			field: "planned_value",
			headerName: "Planned Events",
			width: 150,
		},
		{
			field: "expected_amount_per_unit",
			headerName: "Expected Amount Per Person/Event",
			flex: 1.5,
		},
		{
			field: "total_expected_amount",
			headerName: "Total Expected Amount",
			flex: 1,
		},
		{ field: "actual_amount", headerName: "Amount Raised", flex: 1 },
		{
			field: "status",
			headerName: "Status",
			flex: 1,
			renderCell: (params) => <RoleBadge role={params.value} />,
		},
		{
			field: "actions",
			headerName: "Actions",
			width: 140,
			sortable: false,
			renderCell: (params) => {
				const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(
					null
				);
				const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) =>
					setAnchorEl(event.currentTarget);
				const handleMenuClose = () => setAnchorEl(null);

				const handleOpenFeedback = () => {
					setSelectedAssignmentId(params.row.id);
					setFeedbackOpen(true);
					handleMenuClose();
				};

				return (
					<>
						<IconButton size="small" onClick={handleMenuOpen}>
							<MoreVertIcon />
						</IconButton>
						<Menu
							anchorEl={anchorEl}
							open={Boolean(anchorEl)}
							onClose={handleMenuClose}
						>
							<MenuItem
							component={RouterLink}
							to={`/my-events/${params.row.id}`}
							>
							View Details
							</MenuItem>
							<MenuItem onClick={handleOpenFeedback}>
								Add Feedback
							</MenuItem>
						</Menu>
					</>
				);
			},
		},
	];

	return (
		<Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5", display: "flex" }}>
			<Sidebar />
			<Box
				sx={{
					bgcolor: "#f5f5f5",
					px: 2,
					py: 2,
					position: "absolute",
					top: 0,
					left: "260px",
					right: 0,
					minHeight: "100vh",
				}}
			>
				<Box
					display="flex"
					justifyContent="space-between"
					alignItems="center"
					flexWrap="wrap"
					my={3}
				>
					<Box
						display="flex"
						alignItems="center"
						gap={1}
						mb={{ xs: 2, sm: 0 }}
					>
						<Typography
							variant="h5"
							fontWeight="bold"
							// color="black"
						>
							My {event_type_name} Events
						</Typography>
					</Box>
					<Box width={{ xs: "100%", sm: "280px", md: "320px" }}>
						<TextField
							placeholder="Search..."
							value={search}
							onChange={handleSearch}
							fullWidth
							size="small"
							variant="outlined"
							slotProps={{
								input: {
									startAdornment: (
										<InputAdornment position="start">
											<SearchIcon />
										</InputAdornment>
									),
								},
							}}
						/>
					</Box>
				</Box>

				<Paper elevation={1} sx={{ height: 530, borderRadius: 2 }}>
					<DataGrid
						rows={filteredRows}
						columns={columns}
						pageSizeOptions={[10, 25, 50, 100]}
						getRowId={(row) => row.id}
						disableRowSelectionOnClick
						sx={{
							border: "none",
							fontSize: "0.9rem",
							"& .MuiDataGrid-columnHeaders": {
								backgroundColor: "#eef2fb",
								fontWeight: "bold",
							},
							"& .MuiDataGrid-row:hover": {
								backgroundColor: "#f9f9f9",
							},
							"& .MuiDataGrid-cell:focus": {
								outline: "none",
							},
						}}
					/>
				</Paper>
			</Box>

			<FeedbackDialog
				assignmentId={selectedAssignmentId ?? 0}
				open={feedbackOpen}
				onClose={() => {
					setFeedbackOpen(false);
					setSelectedAssignmentId(null);
				}}
				onSubmitted={() => {
					toast.success("Feedback submitted!");
					fetchEmployeeEvents();
				}}
			/>
		</Box>
	);
};

export default EmployeeEvents;
