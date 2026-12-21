            const baseUrl = "https://vidsrc.xyz/embed/"; // Using vidsrc.xyz as it's often more stable than .me
            
            if (type === 'movie') {
                url = `${baseUrl}movie?tmdb=${id}`;
            } else if (type === 'tv') {
                url = `${baseUrl}tv?tmdb=${id}&season=${season}&episode=${episode}`;
            }

            // Apply Server Logic
            if (currentServer === '2embed') {
                url = `https://www.2embed.cc/embed/${type}/${id}${season && episode ? `&s=${season}&e=${episode}` : ''}`;
            } else if (currentServer === 'embedsu') {
                url = `https://embed.su/embed/${type}/${id}${season && episode ? `/${season}/${episode}` : ''}`;
            }

            document.getElementById('videoFrame').src = url;
        }

        function changeServer(serverName) {
            currentServer = serverName;
            
            // Update UI buttons
            document.querySelectorAll('.server-btn').forEach(btn => {
                btn.classList.remove('active');
                if(btn.innerText.toLowerCase().includes(serverName)) {
                    btn.classList.add('active');
                }
            });

            // Reload current video with new server
            if (currentMedia) {
                const type = currentMedia.media_type === 'tv' || currentMedia.first_air_date ? 'tv' : 'movie';
                const s = document.getElementById('seasonSelect').value;
                const e = document.getElementById('episodeSelect').value;

                if (type === 'tv' && s && e) {
                    updatePlayer(currentMedia.id, 'tv', s, e);
                } else if (type === 'movie') {
                    updatePlayer(currentMedia.id, 'movie');
                }
            }
        }

        // 7. TV Show Logic (Seasons/Episodes)
        async function loadSeasons(tvId) {
            try {
                const res = await fetch(`${BASE_URL}/tv/${tvId}?api_key=${API_KEY}`);
                const data = await res.json();
                const seasonSelect = document.getElementById('seasonSelect');
                
                seasonSelect.innerHTML = '<option value="">Select Season</option>';
                data.seasons.forEach(s => {
                    if(s.season_number > 0) { // Skip specials usually
                        const option = document.createElement('option');
                        option.value = s.season_number;
                        option.innerText = `Season ${s.season_number} (${s.episode_count} eps)`;
                        seasonSelect.appendChild(option);
                    }
                });
            } catch (error) {
                console.error("Error loading seasons:", error);
            }
        }

        async function loadEpisodes() {
            const seasonNum = document.getElementById('seasonSelect').value;
            const episodeSelect = document.getElementById('episodeSelect');
            episodeSelect.innerHTML = '<option value="">Select Episode</option>';
            
            if (!seasonNum) return;

            try {
                const res = await fetch(`${BASE_URL}/tv/${currentMedia.id}/season/${seasonNum}?api_key=${API_KEY}`);
                const data = await res.json();
                
                data.episodes.forEach(ep => {
                    const option = document.createElement('option');
                    option.value = ep.episode_number;
                    option.innerText = `Ep ${ep.episode_number}: ${ep.name}`;
                    episodeSelect.appendChild(option);
                });
            } catch (error) {
                console.error("Error loading episodes:", error);
            }
        }

        function changeEpisode() {
            const s = document.getElementById('seasonSelect').value;
            const e = document.getElementById('episodeSelect').value;
            if (s && e) {
                updatePlayer(currentMedia.id, 'tv', s, e);
            }
        }

        // 8. Download Logic (Simulated)
        function generateDownloadLinks(title, type) {
            const container = document.getElementById('downloadLinks');
            container.innerHTML = '';

            // Since we don't have a real backend to scrape torrents, we simulate links
            // In a real app, this would call a backend API that returns .torrent or magnet links
            const qualities = [
                { label: '1080p BluRay', size: '1.8 GB' },
                { label: '720p WEB-DL', size: '950 MB' },
                { label: '480p', size: '350 MB' }
            ];

            qualities.forEach(q => {
                const a = document.createElement('a');
                a.className = 'dl-btn';
                a.href = '#'; // Placeholder
                a.onclick = (e) => {
                    e.preventDefault();
                    alert(`Searching for "${title} ${q.label}"...\n\nNote: Direct downloads require a backend torrent scraper. This is a UI demo.`);
                };
                a.innerHTML = `
                    <span>📥 ${q.label}</span>
                    <span class="dl-size">${q.size}</span>
                `;
                container.appendChild(a);
            });
        }

        // Close modal when clicking outside
        window.onclick = function(event) {
            const modal = document.getElementById('playerModal');
            if (event.target == modal) {
                closeModal();
            }
        }
    </script>
</body>
</html>
