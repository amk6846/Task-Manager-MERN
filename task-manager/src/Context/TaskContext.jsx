// src/Context/TaskContext.js

import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const TaskContext = createContext();

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const useTaskContext = () => useContext(TaskContext);

export const TaskProvider = ({ children }) => {
    const [tasks, setTasks] = useState([]);
    const [filteredTasks, setFilteredTasks] = useState([]);
    const [totalTasks, setTotalTasks] = useState(0);
    const [completedTasks, setCompletedTasks] = useState(0);
    const [todoTasks, setTodoTasks] = useState(0);

    useEffect(() => {
        fetchData();
    }, []); // ✅ FIX: dependency remove (important)

    const fetchData = async () => {
        try {
            const response = await axios.get(`${apiUrl}/tasks`);

            const data = response.data;

            setTasks(data);
            setFilteredTasks(data);
            setTotalTasks(data.length);

            const completedCount = data.filter(
                (task) => task.status === "completed"
            ).length;

            setCompletedTasks(completedCount);
            setTodoTasks(data.length - completedCount);

        } catch (err) {
            console.error("Error fetching data:", err);
        }
    };

    const handleFilterClick = (status) => {
        if (status === "all") {
            setFilteredTasks(tasks);
        } else {
            setFilteredTasks(
                tasks.filter((task) => task.status === status)
            );
        }
    };

    const addTask = async (title, description, status) => {
        try {
            const response = await axios.post(`${apiUrl}/tasks`, {
                title,
                description,
                status,
            });

            const newTasks = [...tasks, response.data];

            setTasks(newTasks);
            setFilteredTasks(newTasks);
            setTotalTasks(newTasks.length);

            if (status === "completed") {
                setCompletedTasks((prev) => prev + 1);
            } else {
                setTodoTasks((prev) => prev + 1);
            }

        } catch (err) {
            console.error("Error adding task:", err);
        }
    };

    const deleteTask = async (taskId) => {
        try {
            await axios.delete(`${apiUrl}/tasks/${taskId}`);

            const updatedTasks = tasks.filter(
                (task) => task._id !== taskId   // ✅ FIX: id → _id
            );

            setTasks(updatedTasks);
            setFilteredTasks(updatedTasks);
            setTotalTasks(updatedTasks.length);

            const completedCount = updatedTasks.filter(
                (task) => task.status === "completed"
            ).length;

            setCompletedTasks(completedCount);
            setTodoTasks(updatedTasks.length - completedCount);

        } catch (err) {
            console.error("Error deleting task:", err);
        }
    };

    const editTask = async (taskId, updatedTitle, updatedDescription, updatedStatus) => {
        try {
            await axios.put(`${apiUrl}/tasks/${taskId}`, {
                title: updatedTitle,
                description: updatedDescription,
                status: updatedStatus,
            });

            fetchData();

        } catch (err) {
            console.error("Error editing task:", err);
        }
    };

    const updateTaskStatus = async (taskId, status) => {
        try {
            await axios.put(`${apiUrl}/tasks/${taskId}`, { status });

            const updatedTasks = tasks.map((task) =>
                task._id === taskId ? { ...task, status } : task
            );

            setTasks(updatedTasks);
            setFilteredTasks(updatedTasks);

            const completedCount = updatedTasks.filter(
                (task) => task.status === "completed"
            ).length;

            setCompletedTasks(completedCount);
            setTodoTasks(updatedTasks.length - completedCount);

        } catch (err) {
            console.error("Error updating task status:", err);
        }
    };

    return (
        <TaskContext.Provider
            value={{
                filteredTasks,
                totalTasks,
                completedTasks,
                todoTasks,
                handleFilterClick,
                addTask,
                deleteTask,
                editTask,
                updateTaskStatus,
            }}
        >
            {children}
        </TaskContext.Provider>
    );
};