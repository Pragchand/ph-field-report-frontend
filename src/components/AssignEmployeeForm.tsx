import { useState, useEffect } from "react";
import { Box, Button, TextField, MenuItem, Grid } from "@mui/material";
import axios from "axios";
import toast from "react-hot-toast";
import { AUTH_TOKEN_KEY } from "../constants/storageKeys";

interface Employee {
	id: number;
	name: string;
}

interface Props {
	eventId: number;
	monthName: string;
}

const AssignEmployeeForm = ({ eventId, monthName }: Props) => {
	const [employees, setEmployees] = useState<Employee[]>([]);
	const [selectedEmployee, setSelectedEmployee] = useState<number | null>(
		null
	);

	useEffect(() => {
		const fetchEmployees = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);

				if (!token) {
					localStorage.clear();
					window.location.href = "/";
					return;
				}

				const response = await axios.get(
					`${import.meta.env.VITE_API_URL}/api/users/employees`,
					{
						headers: { Authorization: `Bearer ${token}` },
					}
				);
				setEmployees(response.data);
			} catch (err) {
				console.error("Failed to fetch employees", err);
				toast.error("Failed to load employee list.");
			}
		};
		fetchEmployees();
	}, []);

	useEffect(() => {
		setSelectedEmployee(null);
	}, [monthName]);

	const handleSubmit = async () => {
		if (!selectedEmployee) {
			toast.error("Please select an employee.");
			return;
		}

		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			const payload = {
				event_id: eventId,
				user_id: selectedEmployee,
				month_name: monthName,
			};

			await axios.post(
				`${import.meta.env.VITE_API_URL}/api/employee-assignments`,
				payload,
				{
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "application/json",
					},
				}
			);
			toast.success("Employee assigned successfully!");
		} catch (err: unknown) {
			if (axios.isAxiosError(err) && err.response) {
				if (err.response.status === 409) {
					toast.error(err.response.data.detail);
				} else {
					toast.error("Failed to assign employee. Please try again.");
				}
			} else {
				toast.error(
					"An unexpected error occurred. Please check your network connection."
				);
			}
		}
	};

	return (
		<Box component="form">
			<Grid container spacing={2} alignItems="center">
				<Grid size={{ xs: 12, sm: 6 }}>
					<TextField
						select
						fullWidth
						label="Select Employee"
						value={selectedEmployee || ""}
						onChange={(e) =>
							setSelectedEmployee(Number(e.target.value))
						}
					>
						{employees.map((employee) => (
							<MenuItem key={employee.id} value={employee.id}>
								{employee.name}
							</MenuItem>
						))}
					</TextField>
				</Grid>
				<Grid size={{ xs: 12, sm: 6 }}>
					<Button
						variant="contained"
						onClick={handleSubmit}
						sx={{
							backgroundColor: "#003f8a",
							"&:hover": { backgroundColor: "#002e6b" },
						}}
					>
						Assign
					</Button>
				</Grid>
			</Grid>
		</Box>
	);
};

export default AssignEmployeeForm;
