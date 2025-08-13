import React, { useEffect, useState } from "react";
import { Box, List, ListItemButton, ListItemText, Typography, Divider, Button } from "@mui/material";

const menuItems = [
  "Dashboard",
  "Schedules",
  "Fundraising Targets",
  "Events & Campaigns",
  "Work Assignments",
  "Users Management",
  "Leave Management",
  "Mosque Sermons",
  "Donors & Sponsors",
  "Donations",
  "Reports",
];

const Sidebar = () => {
  const [panelTitle, setPanelTitle] = useState("Admin Panel");

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role) {
      switch (role.toLowerCase()) {
        case "admin":
          setPanelTitle("Admin Panel");
          break;
        case "employee":
          setPanelTitle("Employee Panel");
          break;
        case "volunteer":
          setPanelTitle("Volunteer Panel");
          break;
        case "finance":
          setPanelTitle("Finance Panel");
          break;
        default:
          setPanelTitle("Dashboard");
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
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
        {panelTitle}
      </Typography>
      <Divider sx={{ bgcolor: "rgba(255,255,255,0.3)", mb: 2 }} />
      <List sx={{ flexGrow: 1 }}>
        {menuItems.map((item, index) => (
          <ListItemButton
            key={index}
            sx={{
              borderRadius: 1,
              mb: 1,
              "&:hover": { bgcolor: "#dddbdbff" },
            }}
          >
            <ListItemText
              primary={item}
              primaryTypographyProps={{ fontSize: 14 }}
            />
          </ListItemButton>
        ))}
      </List>
      <Box
        sx={{
          p: 2,
          borderTop: "1px solid #ccc",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Button
          variant="contained"
          sx={{
            bgcolor: "#ebeaeaff",
            color: "black",
            px: 6,
            mr: 6,
            "&:hover": { bgcolor: "#dcdcdc" },
          }}
          onClick={handleLogout}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );
};

export default Sidebar;
