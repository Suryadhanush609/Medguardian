
export function startSimulation(store: any) {
    if (!store.activeOrder) return;

    console.log("Starting Simulation for Order:", store.activeOrder.id);

    const stages = ['confirmed', 'picked_up', 'out_for_delivery', 'delivered'];
    let currentStageIndex = stages.indexOf(store.activeOrder.status);

    // If status is not in stages (e.g. 'placed'), start from beginning
    if (currentStageIndex === -1) currentStageIndex = 0;

    const interval = setInterval(() => {
        if (!store.activeOrder || store.activeOrder.status === 'delivered') {
            clearInterval(interval);
            return;
        }

        currentStageIndex++;

        if (currentStageIndex < stages.length) {
            const newStatus = stages[currentStageIndex];
            store.activeOrder.status = newStatus;
            console.log("Simulation Update: Status ->", newStatus);

            // Mock Location Update if Out For Delivery
            if (newStatus === 'out_for_delivery' && store.activeOrder.driver) {
                // Move driver closer to pharmacy or user
                // For now just slight jitter
                const [lat, lng] = store.activeOrder.driver.location;
                store.activeOrder.driver.location = [lat + 0.001, lng + 0.001];
            }

            store.notify();
        } else {
            // Completed
            clearInterval(interval);
            // Don't auto-complete in store, let user see 'Delivered' state?
            // Or auto-complete after delay.
            // For now, leave it as 'delivered'.
        }
    }, 8000); // 8 seconds per stage
}
