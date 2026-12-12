# pg-dev.ps1
# Usage: .\scripts\pg-dev.ps1 [start|stop|status|init-db]

param (
    [Parameter(Mandatory=$true)]
    [ValidateSet("start", "stop", "status", "init-db")]
    $Action
)

$PG_BIN = "D:\PostgreSQL\pgsql\bin"
$PG_DATA = "D:\Incubyte-Dev-Cache\db\dev"
$PG_LOG = "D:\Incubyte-Dev-Cache\db\dev\pg.log"
$PORT = 5432

switch ($Action) {
    "start" {
        Write-Host "Starting PostgreSQL (Dev) on port $PORT..."
        & "$PG_BIN\pg_ctl.exe" -D $PG_DATA -l $PG_LOG -o "-p $PORT" start
    }
    "stop" {
        Write-Host "Stopping PostgreSQL (Dev)..."
        & "$PG_BIN\pg_ctl.exe" -D $PG_DATA stop
    }
    "status" {
        & "$PG_BIN\pg_ctl.exe" -D $PG_DATA status
    }
    "init-db" {
        Write-Host "Creating databases..."
        & "$PG_BIN\createdb.exe" -p $PORT -U postgres incubyte_events_dev
    }
}
