import React, { useEffect, useState } from "react";
import {
	Box,
	Typography,
	Paper,
	IconButton,
	InputAdornment,
	Button,
	TextField,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Menu,
	MenuItem,
} from "@mui/material";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import SearchIcon from "@mui/icons-material/Search";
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
      statusStyles = "bg-green-50 text-green-700 border-green-200  hover:bg-green-200";
      break;
    case "reject":
    case "rejected":
      statusStyles = "bg-red-50 text-red-700 border-red-200 hover:bg-red-200";
      break;
    default:
      statusStyles = "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200";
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
					? params.value.charAt(0).toUpperCase() + params.value.slice(1)
					: "",
		},
		// { field: "reason", headerName: "Reason", flex: 1.5 },
		// { field: "reject_reason", headerName: "Reject Reason", flex: 1.5 },
		{ field: "start_date", headerName: "Request Date", flex: 1.5,
			renderCell: (params) => {
				const date = params.value;
				if (!date) return "-";
				return format(new Date(date), "dd-MMM-yyyy"); 
			},
		},
		{ field: "end_date", headerName: "To Date", flex: 1,
			renderCell: (params) => {
				const date = params.value;
				if (!date) return "-";
				return format(new Date(date), "dd-MMM-yyyy"); 
			},
		},
		{ field: "status", headerName: "Status", flex: 1,
			renderCell: (params) => {
				const value = params.value === "reject" ? "rejected" : params.value;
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
							<span className="material-symbols-outlined">
								visibility
							</span>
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
							open={Boolean(anchorEl) && selectedRowId === params.row.id}
							onClose={() => setAnchorEl(null)}
						>
						<MenuItem
							onClick={() => {
								setReason(
								params.row.reject_reason
									? params.row.reject_reason
									: "No reject reason provided"
								);
								setOpenDialog(true);
								setAnchorEl(null);
							}}
							>Leave Reason</MenuItem>
						</Menu>
						</>
						)}
				</Box>
			),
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
							color="black"
						>
							Leaves List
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
								placeholder="Search by name, email, role, phone, country or city"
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
						{(userRole === "employee" ||
							userRole === "volunteer") && (
							<Button
								variant="contained"
								onClick={() =>
									(window.location.href = "/leaves/new")
								}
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
									<Box className="material-symbols-outlined">
										add
									</Box>
									<Box>New Leave</Box>
								</Box>
							</Button>
						)}
					</Box>
				</Box>
				<Paper elevation={1} sx={{ height: 530, borderRadius: 2 }}>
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
				</Paper>
				{/* Reject Reason Modal */}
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
			</Box>
			<Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
				<DialogTitle>Leave Reason</DialogTitle>
				<DialogContent>{reason}</DialogContent>
				<DialogActions>
				<Button onClick={() => setOpenDialog(false)}>Close</Button>
				</DialogActions>
			</Dialog>
		</Box>
	);
};

export default Leaves;
