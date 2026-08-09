@echo off
cd /d "%~dp0backend"
echo Spring Boot + Java 21 + PostgreSQL
echo Profile: local (default)
echo.
echo Make sure PostgreSQL is running and database 'acadine' exists.
echo Run scripts\setup-postgres.sql once if not created yet.
echo.
mvn spring-boot:run -Dspring-boot.run.profiles=local
pause
