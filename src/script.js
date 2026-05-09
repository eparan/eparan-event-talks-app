document.addEventListener('DOMContentLoaded', () => {
    const talksContainer = document.getElementById('talks-container');
    const categorySearchInput = document.getElementById('category-search');

    // talkData will be injected by the Node.js generator
    const allTalks = window.talkData || [];

    // Function to format time
    function formatTime(date) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    // Function to render the schedule
    function renderSchedule(talksToRender) {
        talksContainer.innerHTML = ''; // Clear previous entries

        let currentTime = new Date();
        currentTime.setHours(10, 0, 0, 0); // Event starts at 10:00 AM

        let talkIndex = 0;
        let scheduleItems = [];

        while (talkIndex < allTalks.length) {
            // Add talk
            if (talksToRender.includes(allTalks[talkIndex])) {
                const talkStartTime = new Date(currentTime);
                const talkEndTime = new Date(currentTime.getTime() + allTalks[talkIndex].duration * 60 * 1000);
                scheduleItems.push({
                    type: 'talk',
                    talk: allTalks[talkIndex],
                    startTime: talkStartTime,
                    endTime: talkEndTime
                });
                currentTime = new Date(talkEndTime);
            } else {
                // If talk is filtered out, skip its duration but keep time moving
                currentTime = new Date(currentTime.getTime() + allTalks[talkIndex].duration * 60 * 1000);
            }
            
            talkIndex++;

            // Add transition if not the last talk
            if (talkIndex < allTalks.length) {
                const transitionStartTime = new Date(currentTime);
                currentTime = new Date(currentTime.getTime() + 10 * 60 * 1000); // 10 minute transition
                scheduleItems.push({
                    type: 'transition',
                    startTime: transitionStartTime,
                    endTime: currentTime
                });

                // Insert lunch break after the third talk
                if (talkIndex === 3) {
                    const lunchStartTime = new Date(currentTime);
                    currentTime = new Date(currentTime.getTime() + 60 * 60 * 1000); // 1 hour lunch
                    scheduleItems.push({
                        type: 'break',
                        title: 'Lunch Break',
                        startTime: lunchStartTime,
                        endTime: currentTime
                    });
                }
            }
        }

        // Render the filtered schedule items
        scheduleItems.forEach(item => {
            const talkDiv = document.createElement('div');
            talkDiv.classList.add('talk-entry');

            const timeDiv = document.createElement('div');
            timeDiv.classList.add('talk-time');
            timeDiv.textContent = `${formatTime(item.startTime)} - ${formatTime(item.endTime)}`;
            talkDiv.appendChild(timeDiv);

            const detailsDiv = document.createElement('div');
            detailsDiv.classList.add('talk-details');

            if (item.type === 'talk') {
                const title = document.createElement('h3');
                title.classList.add('talk-title');
                title.textContent = item.talk.title;
                detailsDiv.appendChild(title);

                const speakers = document.createElement('p');
                speakers.classList.add('talk-speakers');
                speakers.textContent = `Speakers: ${item.talk.speakers.join(', ')}`;
                detailsDiv.appendChild(speakers);

                const category = document.createElement('p');
                category.classList.add('talk-category');
                category.textContent = `Categories: ${item.talk.category.join(', ')}`;
                detailsDiv.appendChild(category);

                const description = document.createElement('p');
                description.classList.add('talk-description');
                description.textContent = item.talk.description;
                detailsDiv.appendChild(description);
            } else if (item.type === 'break') {
                talkDiv.classList.add('break');
                const title = document.createElement('h3');
                title.classList.add('talk-title');
                title.textContent = item.title;
                detailsDiv.appendChild(title);
            } else if (item.type === 'transition') {
                // Transitions are not explicitly displayed as separate entries,
                // their time is just accounted for in the schedule flow.
                // However, if we wanted to display them, we could add logic here.
                return; // Do not append transition div to container
            }

            talkDiv.appendChild(detailsDiv);
            talksContainer.appendChild(talkDiv);
        });
    }

    // Initial render of all talks
    renderSchedule(allTalks);

    // Search functionality
    categorySearchInput.addEventListener('input', (event) => {
        const searchTerm = event.target.value.toLowerCase().trim();
        const filteredTalks = allTalks.filter(talk =>
            talk.category.some(cat => cat.toLowerCase().includes(searchTerm))
        );
        renderSchedule(filteredTalks);
    });
});
