import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Grid from "@mui/material/Grid";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from '@mui/icons-material/Add';
import { Link as RouterLink } from "react-router-dom";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import toast from "react-hot-toast";
import { format } from "date-fns";
interface Leaves {
	id: number;
	user_id: string;
	supervisor: string;
	status: string;
	requested_date: string;
	reason_type: string;
	reject_reason: string;
	reason_details: string;
	current_date: string;
}

const StatusBadge = ({ status }: { status: string }) => {
	const formatted =
		status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();

	let statusStyles = "";

	switch (status.toLowerCase()) {
		case "approved":
			statusStyles =
				"bg-green-50 text-green-700 border-green-200  hover:bg-green-200";
			break;
		case "reject":
		case "rejected":
			statusStyles =
				"bg-red-50 text-red-700 border-red-200 hover:bg-red-200";
			break;
		default:
			statusStyles =
				"bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200";
	}

	return (
		<Typography
			fontWeight={600}
			fontSize={"0.75rem"}
			className={`inline-flex items-center rounded-full border px-2.5 py-0.5 capitalize ${statusStyles}`}
		>
			{formatted}
		</Typography>
	);
};

const Leaves = () => {
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<Leaves[]>([]);
	const [filteredRows, setFilteredRows] = useState<Leaves[]>([]);
	const [userRole, setUserRole] = useState<string | null>(null);
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
	const [openRejectModal, setOpenRejectModal] = useState(false);
	const [rejectReason, setRejectReason] = useState("");
	const [openDialog, setOpenDialog] = useState(false);
	const [reason, setReason] = useState("");

	useEffect(() => {
		const role = localStorage.getItem("AUTH_USER");
		setUserRole(role);
		const fetchLeaves = async () => {
			try {
				const token = localStorage.getItem("AUTH_TOKEN");
				const response = await fetch(
					`${import.meta.env.VITE_API_URL}/api/leaves/list`,
					{
						headers: {
							Authorization: `Bearer ${token}`,
							"Content-Type": "application/json",
						},
					}
				);

				if (!response.ok) {
					throw new Error(`Failed with status ${response.status}`);
				}

				const data: Leaves[] = await response.json();
				setRows(data);
				setFilteredRows(data);
			} catch (error) {
				console.error("Failed to fetch leaves:", error);
			}
		};

		fetchLeaves();
	}, []);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.user_id.toLowerCase().includes(value) ||
				row.supervisor.toLowerCase().includes(value) ||
				row.status.toLowerCase().includes(value) ||
				row.reason_type.toLowerCase().includes(value) ||
				row.reason_details.toLowerCase().includes(value)
		);
		setFilteredRows(filtered);
	};
	const handleApprove = async (id: number) => {
		try {
			const token = localStorage.getItem("AUTH_TOKEN");
			const response = await fetch(
				`${import.meta.env.VITE_API_URL}/api/leaves/approve/${id}`,
				{
					method: "PUT",
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ status: "approved" }),
				}
			);

			if (!response.ok) throw new Error("Failed to approve leave");

			toast.success("Leave approved successfully.");
			setRows((prev) =>
				prev.map((row) =>
					row.id === id ? { ...row, status: "approved" } : row
				)
			);
			setFilteredRows((prev) =>
				prev.map((row) =>
					row.id === id ? { ...row, status: "approved" } : row
				)
			);
		} catch (error) {
			console.error(error);
			toast.error("Error approving leave.");
		}
	};

	const handleReject = async (id: number, reject_reason: string) => {
		try {
			const token = localStorage.getItem("AUTH_TOKEN");
			const response = await fetch(
				`${import.meta.env.VITE_API_URL}/api/leaves/approve/${id}`,
				{
					method: "PUT",
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "application/json",
					},
					body: JSON.stringify({
						status: "reject",
						reject_reason: reject_reason,
					}),
				}
			);

			if (!response.ok) throw new Error("Failed to reject leave");

			toast.success("Leave rejected.");

			setRows((prev) =>
				prev.map((row) =>
					row.id === id ? { ...row, status: "reject" } : row
				)
			);
			setFilteredRows((prev) =>
				prev.map((row) =>
					row.id === id ? { ...row, status: "reject" } : row
				)
			);
		} catch (error) {
			console.error(error);
			toast.error("Error rejecting leave.");
		}
	};

	const columns: GridColDef[] = [
		{
			field: "counter",
			headerName: "#",
			width: 60,
			renderCell: (params) =>
				params.api.getAllRowIds().indexOf(params.id) + 1,
		},
		{ field: "user_name", headerName: "User Name", flex: 1 },
		{
			field: "leave_type",
			headerName: "Leave type",
			flex: 1,
			renderCell: (params) =>
				params.value
					? params.value.charAt(0).toUpperCase() +
					  params.value.slice(1)
					: "",
		},
		{
			field: "start_date",
			headerName: "Request Date",
			flex: 1.5,
			renderCell: (params) => {
				const date = params.value;
				if (!date) return "-";
				return format(new Date(date), "dd-MMM-yyyy");
			},
		},
		{
			field: "end_date",
			headerName: "To Date",
			flex: 1,
			renderCell: (params) => {
				const date = params.value;
				if (!date) return "-";
				return format(new Date(date), "dd-MMM-yyyy");
			},
		},
		{
			field: "status",
			headerName: "Status",
			flex: 1,
			renderCell: (params) => {
				const value =
					params.value === "reject" ? "rejected" : params.value;
				return <StatusBadge status={value} />;
			},
		},
		{
			field: "actions",
			headerName: "Actions",
			width: 120,
			sortable: false,
			renderCell: (params) => (
				<Box>
					{userRole === "manager" ? (
						<>
							<IconButton
								size="small"
								onClick={(e) => {
									setAnchorEl(e.currentTarget);
									setSelectedRowId(params.row.id);
								}}
							>
								<MoreVertIcon />
							</IconButton>

							{/* Menu */}
							<Menu
								anchorEl={anchorEl}
								open={Boolean(anchorEl)}
								onClose={() => setAnchorEl(null)}
							>
								<MenuItem
									onClick={() => {
										handleApprove(params.row.id);
										setAnchorEl(null);
									}}
								>
									Approve
								</MenuItem>
								<MenuItem
									onClick={() => {
										setOpenRejectModal(true);
										setAnchorEl(null);
									}}
								>
									Reject
								</MenuItem>
							</Menu>
						</>
					) : userRole === "admin" ? (
						<IconButton
							size="small"
							color="primary"
							// onClick={() =>
							// 	(window.location.href = `/leaves/${params.row.id}`)
							// }
						>
							<VisibilityIcon/>
						</IconButton>
					) : (
						<>
							<IconButton
								size="small"
								onClick={(e) => {
									setAnchorEl(e.currentTarget);
									setSelectedRowId(params.row.id);
								}}
							>
								<MoreVertIcon />
							</IconButton>
							<Menu
								anchorEl={anchorEl}
								open={
									Boolean(anchorEl) &&
									selectedRowId === params.row.id
								}
								onClose={() => setAnchorEl(null)}
							>
								<MenuItem
									onClick={() => {
										setReason(
											params.row.reject_reason
												? params.row.reject_reason
												: "Only rejected reason will show here"
										);
										setOpenDialog(true);
										setAnchorEl(null);
									}}
								>
									Leave Reason
								</MenuItem>
							</Menu>
						</>
					)}
				</Box>
			),
		},
	];

	return (
		<Box>
			<Grid
				container
				alignItems="center"
				justifyContent="space-between"
				spacing={2}
				p={2}
				my={3}
			>
				<Grid size={{ sm: "auto", xs: 12 }}>
					<Typography
						variant="h5"
						fontWeight="bold"
						color="black"
						flex={{ xs: "1 1 100%", sm: "auto" }}
					>
						Time Off Requests
					</Typography>
				</Grid>
				<Grid size={{ xs: 12, md: 4, sm: 6 }}>
					<TextField
						placeholder="Search by name, email, role, city"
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
					{/* </Box> */}
				</Grid>
				{(userRole === "employee" || userRole === "volunteer") && (
					<Grid size={{ sm: "auto", xs: 12 }}>
						<Button
							component={RouterLink}
							to="/leaves/new"
							variant="contained"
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
								<AddIcon />
								<Box>New Leave</Box>
							</Box>
							</Button>
					</Grid>
				)}
			</Grid>
			<Paper
				elevation={1}
				sx={{ height: 530, borderRadius: 2, overflowX: "auto", p: 2 }}
			>
				<Box sx={{ width: "100%", minWidth: 600 }}>
					<DataGrid
						rows={filteredRows}
						columns={columns}
						paginationModel={{ pageSize: 10, page: 0 }}
						pageSizeOptions={[10]}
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
				</Box>
			</Paper>
			<Box sx={{ width: "100%", minWidth: 600 }}>
				<Dialog
					open={openRejectModal}
					onClose={() => setOpenRejectModal(false)}
				>
					<DialogTitle>Reject Leave</DialogTitle>
					<DialogContent>
						<TextField
							fullWidth
							multiline
							rows={3}
							placeholder="Enter reject reason"
							value={rejectReason}
							onChange={(e) => setRejectReason(e.target.value)}
						/>
					</DialogContent>
					<DialogActions>
						<Button
							onClick={() => setOpenRejectModal(false)}
							color="secondary"
						>
							Cancel
						</Button>
						<Button
							onClick={() => {
								if (selectedRowId) {
									handleReject(selectedRowId, rejectReason);
								}
								setOpenRejectModal(false);
								setRejectReason("");
							}}
							color="error"
							variant="contained"
						>
							Submit
						</Button>
					</DialogActions>
				</Dialog>
				<Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
					<DialogTitle>Leave Reason</DialogTitle>
					<DialogContent>{reason}</DialogContent>
					<DialogActions>
						<Button onClick={() => setOpenDialog(false)}>
							Close
						</Button>
					</DialogActions>
				</Dialog>
			</Box>
		</Box>
	);
};

export default Leaves;
