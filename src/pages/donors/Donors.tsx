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
} from "@mui/material";
import VolunteerActivismIcon from "@mui/icons-material/VolunteerActivism";
import EditIcon from "@mui/icons-material/Edit";
import { AUTH_USER_KEY } from "../../constants/storageKeys";

interface Donor {
	id: number;
	name: string;
	email: string;
	phone: string;
	amount: number;
	purpose: string;
}

const Donors = () => {
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<Donor[]>([]);
	const [filteredRows, setFilteredRows] = useState<Donor[]>([]);
	const [userRole, setUserRole] = useState<string>("");

	useEffect(() => {
		const fetchDonors = async () => {
			try {
				const response = await fetch(
					`${import.meta.env.VITE_API_URL}/api/donors/`
				);
				const data: Donor[] = await response.json();
				setRows(data);
				setFilteredRows(data);
				const role = localStorage.getItem(AUTH_USER_KEY);
				if (role) {
					setUserRole(role.toLowerCase());
				}
			} catch (error) {
				console.error("Failed to fetch donors:", error);
			}
		};

		fetchDonors();
	}, []);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.name.toLowerCase().includes(value) ||
				row.email.toLowerCase().includes(value)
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
				>
					<Box
						display="flex"
						alignItems="center"
						gap={1}
						mb={{ xs: 2, sm: 0 }}
					>
						<VolunteerActivismIcon color="primary" />
						<Typography
							variant="h5"
							fontWeight="bold"
							color="black"
						>
							Donors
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
								placeholder="Search donors..."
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
						{userRole === "manager" && (
							<Button
								variant="contained"
								onClick={() =>
									(window.location.href = "/donors/new")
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
									<Box>New Donor</Box>
								</Box>
							</Button>
						)}
					</Box>
				</Box>
				<Paper
					elevation={1}
					sx={{
						borderRadius: 2,
						width: "100%",
						mt: 3,
						overflow: "auto",
					}}
				>
					<TableContainer>
						<Table>
							<TableHead>
								<TableRow sx={{ backgroundColor: "#eef2fb" }}>
									<TableCell>#</TableCell>
									<TableCell>Name</TableCell>
									<TableCell>Email</TableCell>
									<TableCell>Phone</TableCell>
									<TableCell align="center">Actions</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{filteredRows.length > 0 ? (
									filteredRows.map((row, index) => (
										<TableRow
											key={row.id}
											sx={{
												"&:hover": { backgroundColor: "#f9f9f9" },
											}}
										>
											<TableCell>{index + 1}</TableCell>
											<TableCell>{row.name}</TableCell>
											<TableCell>{row.email}</TableCell>
											<TableCell>{row.phone}</TableCell>
											<TableCell align="center">
												<IconButton size="small" color="primary">
													<EditIcon />
												</IconButton>
											</TableCell>
										</TableRow>
									))
								) : (
									<TableRow>
										<TableCell colSpan={5} align="center">
											No donors found
										</TableCell>
									</TableRow>
								)}
							</TableBody>
						</Table>
					</TableContainer>
				</Paper>
			</Box>
		</Box>
	);
};

export default Donors;
