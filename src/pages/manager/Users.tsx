import React, { useEffect, useState } from "react";
import {
	Box,
	Typography,
	Paper,
	IconButton,
	InputAdornment,
	Button,
	TextField,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	TablePagination,
} from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";

interface User {
	id: number;
	name: string;
	email: string;
	role: string;
	phone_number: string;
	city: string;
	created_at: string;
}

const RoleBadge = ({ role }: { role: string }) => {
	const formatted =
		role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();

	let roleStyles = "";

	switch (role.toLowerCase()) {
		case "admin":
			roleStyles = "bg-red-50 text-red-700 hover:bg-red-200";
			break;
		case "manager":
			roleStyles = "bg-blue-50 text-blue-700 hover:bg-blue-200";
			break;
		case "employee":
			roleStyles = "bg-green-50 text-green-700 hover:bg-green-200";
			break;
		case "volunteer":
			roleStyles = "bg-yellow-50 text-yellow-700 hover:bg-yellow-200";
			break;
		default:
			roleStyles = "bg-gray-100 text-gray-600 hover:bg-gray-200";
	}

	return (
		<Typography
			fontWeight={600}
			fontSize={"0.75rem"}
			className={`inline-flex items-center rounded-full border px-2.5 py-0.5 capitalize transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent ${roleStyles}`}
		>
			{formatted}
		</Typography>
	);
};

const Users = () => {
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<User[]>([]);
	// const [userRole, setUserRole] = useState<string | null>(null);
	const [filteredRows, setFilteredRows] = useState<User[]>([]);
	const [page, setPage] = useState(0);
	const [rowsPerPage, setRowsPerPage] = useState(10);

	useEffect(() => {
		// const role = localStorage.getItem("AUTH_USER");
		// setUserRole(role);
		const fetchUsers = async () => {
			try {
				const token = localStorage.getItem("AUTH_TOKEN");
				const response = await fetch(
					`${import.meta.env.VITE_API_URL}/api/users/`,
					{
						headers: {
							Authorization: `Bearer ${token}`,
							"Content-Type": "application/json",
						},
					}
				);
				const data: User[] = await response.json();
				const filteredData = data.filter(
					(user) =>
						user.role === "employee" || user.role === "volunteer"
				);
				setRows(filteredData);
				setFilteredRows(filteredData);
			} catch (error) {
				console.error("Failed to fetch users:", error);
			}
		};

		fetchUsers();
	}, []);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				(row.role === "employee" || row.role === "volunteer") &&
				(row.name.toLowerCase().includes(value) ||
					row.email.toLowerCase().includes(value) ||
					row.role.toLowerCase().includes(value) ||
					row.city?.toLowerCase().includes(value))
		);
		setFilteredRows(filtered);
		setPage(0);
	};
	const handleChangePage = (event: unknown, newPage: number) => {
		setPage(newPage);
	};

	const handleChangeRowsPerPage = (
		event: React.ChangeEvent<HTMLInputElement>
	) => {
		setRowsPerPage(parseInt(event.target.value, 10));
		setPage(0);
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
					mb={3}
					mt={4}
				>
					<Box
						display="flex"
						alignItems="center"
						gap={1}
						mb={{ xs: 2, sm: 0 }}
					>
						<PeopleIcon color="primary" />
						<Typography
							variant="h5"
							fontWeight="bold"
							color="black"
						>
							Users List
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
												<Box className="material-symbols-outlined">
													search
												</Box>
											</InputAdornment>
										),
									},
								}}
							/>
						</Box>
						<Box>
							<Button
								variant="contained"
								onClick={() =>
									(window.location.href = "/users/new")
								}
								sx={{
									backgroundColor: "#003f8a",
									fontWeight: 600,
									py: 1,
									px: 3,
									textTransform: "none",
									borderRadius: 5,
									"&:hover": { backgroundColor: "#002e6b" },
								}}
							>
								<Box className="inline-flex items-center gap-2">
									<Box className="material-symbols-outlined">
										add
									</Box>
									New User
								</Box>
							</Button>
						</Box>
					</Box>
				</Box>
				<Paper elevation={1} sx={{ borderRadius: 2 }}>
					<TableContainer>
						<Table size="small">
							<TableHead sx={{ backgroundColor: "#eef2fb" }}>
								<TableRow>
									<TableCell>#</TableCell>
									<TableCell>Name</TableCell>
									<TableCell>Email</TableCell>
									<TableCell>Role</TableCell>
									<TableCell>Phone</TableCell>
									<TableCell>City</TableCell>
									<TableCell>Actions</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{filteredRows
									.slice(
										page * rowsPerPage,
										page * rowsPerPage + rowsPerPage
									)
									.map((row, index) => (
										<TableRow
											key={row.id}
											hover
											sx={{
												"&:hover": {
													backgroundColor: "#f9f9f9",
												},
											}}
										>
											<TableCell>
												{page * rowsPerPage + index + 1}
											</TableCell>
											<TableCell>{row.name}</TableCell>
											<TableCell>{row.email}</TableCell>
											<TableCell>
												<RoleBadge role={row.role} />
											</TableCell>
											<TableCell>
												{row.phone_number}
											</TableCell>
											<TableCell>{row.city}</TableCell>
											<TableCell>
												<IconButton
													size="small"
													color="primary"
													onClick={() =>
														(window.location.href = `/admin/users/${row.id}`)
													}
												>
													<span className="material-symbols-outlined">
														edit
													</span>
												</IconButton>
											</TableCell>
										</TableRow>
									))}
							</TableBody>
						</Table>
					</TableContainer>

					<TablePagination
						rowsPerPageOptions={[5, 10, 25]}
						component="div"
						count={filteredRows.length}
						rowsPerPage={rowsPerPage}
						page={page}
						onPageChange={handleChangePage}
						onRowsPerPageChange={handleChangeRowsPerPage}
					/>
				</Paper>
			</Box>
		</Box>
	);
};

export default Users;
