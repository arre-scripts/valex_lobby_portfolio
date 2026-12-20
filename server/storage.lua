LobbyStore = {}

function LobbyStore.createTables()
    MySQL.query.await([[
        CREATE TABLE IF NOT EXISTS lobby_events (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT,
            title VARCHAR(64) NOT NULL,
            description VARCHAR(255) NOT NULL DEFAULT '',
            effect VARCHAR(16) NOT NULL DEFAULT 'none',
            value VARCHAR(32) NULL,
            starts_at INT UNSIGNED NOT NULL,
            ends_at INT UNSIGNED NOT NULL,
            weekly TINYINT(1) NOT NULL DEFAULT 0,
            created_by VARCHAR(64) NOT NULL DEFAULT '',
            PRIMARY KEY (id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ]])

    MySQL.query.await([[
        CREATE TABLE IF NOT EXISTS lobby_event_marks (
            event_key VARCHAR(64) NOT NULL,
            player_id INT UNSIGNED NOT NULL,
            kind VARCHAR(8) NOT NULL,
            name VARCHAR(64) NOT NULL DEFAULT '',
            created_at INT UNSIGNED NOT NULL,
            PRIMARY KEY (event_key, player_id, kind),
            KEY idx_lobby_marks_created (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ]])

    MySQL.query.await([[
        CREATE TABLE IF NOT EXISTS lobby_matches (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT,
            player_id INT UNSIGNED NOT NULL,
            kind VARCHAR(8) NOT NULL,
            label VARCHAR(64) NOT NULL DEFAULT '',
            kills SMALLINT UNSIGNED NOT NULL DEFAULT 0,
            deaths SMALLINT UNSIGNED NOT NULL DEFAULT 0,
            headshots SMALLINT UNSIGNED NOT NULL DEFAULT 0,
            seconds INT UNSIGNED NOT NULL DEFAULT 0,
            ended_at INT UNSIGNED NOT NULL,
            PRIMARY KEY (id),
            KEY idx_lobby_matches_player (player_id, id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ]])
end

function LobbyStore.prune(now)
    local week = 604800

    MySQL.update.await("DELETE FROM lobby_events WHERE weekly = 0 AND ends_at < ?", {now - week})
    MySQL.update.await("DELETE FROM lobby_event_marks WHERE created_at < ?", {now - (Config.Events.lookAheadDays * 86400 + week)})
    MySQL.update.await("DELETE FROM lobby_matches WHERE ended_at < ?", {now - Config.History.days * 86400})
end

function LobbyStore.loadEvents()
    return MySQL.query.await("SELECT id, title, description, effect, value, starts_at, ends_at, weekly FROM lobby_events") or {}
end

function LobbyStore.insertEvent(event, actor)
    return MySQL.insert.await(
        "INSERT INTO lobby_events (title, description, effect, value, starts_at, ends_at, weekly, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        {event.title, event.description, event.effect, event.value, event.startsAt, event.endsAt, event.weekly and 1 or 0, actor}
    )
end

function LobbyStore.updateEvent(event)
    MySQL.update(
        "UPDATE lobby_events SET title = ?, description = ?, effect = ?, value = ?, starts_at = ?, ends_at = ?, weekly = ? WHERE id = ?",
        {event.title, event.description, event.effect, event.value, event.startsAt, event.endsAt, event.weekly and 1 or 0, event.id}
    )
end

function LobbyStore.deleteEvent(id)
    MySQL.update("DELETE FROM lobby_events WHERE id = ?", {id})
end

function LobbyStore.loadMarks()
    return MySQL.query.await("SELECT event_key, player_id, kind, name FROM lobby_event_marks") or {}
end

function LobbyStore.setMark(key, dbId, kind, name, isOn)
    if (not isOn) then
        MySQL.update("DELETE FROM lobby_event_marks WHERE event_key = ? AND player_id = ? AND kind = ?", {key, dbId, kind})

        return
    end

    MySQL.insert(
        "INSERT IGNORE INTO lobby_event_marks (event_key, player_id, kind, name, created_at) VALUES (?, ?, ?, ?, ?)",
        {key, dbId, kind, name, os.time()}
    )
end

function LobbyStore.insertMatch(dbId, match)
    MySQL.insert(
        "INSERT INTO lobby_matches (player_id, kind, label, kills, deaths, headshots, seconds, ended_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        {dbId, match.kind, match.label, match.kills, match.deaths, match.headshots, match.seconds, match.endedAt},
        function()
            MySQL.update(
                "DELETE FROM lobby_matches WHERE player_id = ? AND id NOT IN (SELECT id FROM (SELECT id FROM lobby_matches WHERE player_id = ? ORDER BY id DESC LIMIT ?) kept)",
                {dbId, dbId, Config.History.keep}
            )
        end
    )
end

function LobbyStore.loadMatches(dbId, limit)
    return MySQL.query.await(
        "SELECT kind, label, kills, deaths, headshots, seconds, ended_at AS endedAt FROM lobby_matches WHERE player_id = ? ORDER BY id DESC LIMIT ?",
        {dbId, limit}
    ) or {}
end