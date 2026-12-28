cd "$(dirname "$0")"; mkdir -p ../scan; export XF=1 B=http://localhost:3120
i=0; for l in Deutsch English Français Español Português العربية हिन्दी 中文; do (timeout 280 node lang9.js "$l" > ../scan/$l.log 2>&1) & i=$((i+1)); [ $((i%4)) = 0 ] && wait; done; wait; echo fertig
