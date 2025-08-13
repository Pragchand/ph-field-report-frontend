import React from "react";
import { Box, List, ListItemButton, ListItemText, Typography, Divider, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

const menuItems = [
  "Dashboard",
  "Schedules",
  "Events & Campaigns",
  "Work Assignments",
  "Leave Managements",
  "Mosque Sermons",
  "Donors & Sponsors",
];

const EmployeeSidebar = () => {
    const navigate = useNavigate();
    const handleLogout = () => {
        navigate('/')
        console.log("Logging out...");
  };

  return (
   <Box
      sx={{
        width: 240,
        bgcolor: "#ebeaeaff",
        color: "black",
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        position: "fixed",
        left: 0,
        top: 0,
      }}
    >
      <Typography variant="h6" fontWeight="bold" mb={2} padding={2}>
        Employee Panel
      </Typography>
      <Divider sx={{ bgcolor: "rgba(255,255,255,0.3)", mb: 2 }} />
      <List>
        {menuItems.map((item, index) => (
          <ListItemButton key={index} sx={{ borderRadius: 1, mb: 1, "&:hover": { bgcolor: "#dddbdbff" } }}>
            <ListItemText primary={item} primaryTypographyProps={{ fontSize: 14 }} />
          </ListItemButton>
        ))}
      </List>
      <Box sx={{ p: 2, mt: "auto", mb: 2, borderTop: "1px solid #ccc" }}>
        <Button
            variant="contained"
            color="#ebeaeaff"
            fullWidth
            onClick={handleLogout}
        >
            Logout
        </Button>
        </Box>
    </Box>
  );
};

export default EmployeeSidebar;
