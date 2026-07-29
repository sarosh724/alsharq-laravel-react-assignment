<?php

use App\Models\Country;
use App\Models\Page;
use App\Models\Setting;
use App\Models\User;
use App\Models\UserWatch;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;


function validateDateFormat($date, $format = '')
{
    $is_valid_date = false;
    if (!empty($date)) {
        if (!empty($format)) {
            $dt = DateTime::createFromFormat($format, $date);
            $is_valid_date = $dt !== false && !array_sum($dt->getLastErrors());
        } else {
            $timestamp = !is_numeric($date) ? strtotime($date) : $date;
            if (date("Y", $timestamp) > 1970) $is_valid_date = true;
        }
    }

    return $is_valid_date;
}

/**
 * @param $start
 * @param $end
 * @return float|int
 */
function dayDiff($start, $end)
{
    return abs(round((strtotime($start) - strtotime($end)) / 86400)) + 1;
}

/**
 * @param $datetime
 * @return string|void
 */
function showDateTime($datetime)
{
    if (!validateDateFormat($datetime)) {
        return '';
    }

    return Carbon::parse($datetime)->format('d M, Y H:i:s A');
}

function dateInterval($date1, $date2)
{
    $date1 = new DateTime($date1);
    $date2 = new DateTime($date2);
    if ($date1 < $date2) {
        $interval = $date1->diff($date2);
        return $interval->days;
    } else {
        return 0;
    }
}

/**
 * @param $datetime
 * @return string|void
 */
function showDate($datetime)
{
    if (!validateDateFormat($datetime)) {
        return '';
    }

    return Carbon::parse($datetime)->format('d M, Y');
}

function showMonthYear($datetime)
{
    if (!validateDateFormat($datetime)) {
        return '';
    }

    return Carbon::parse($datetime)->format('F Y');
}

/**
 * Show range of dates, without including redundant information in result. Output format:
 *  * If both dates have same year, month, and day: 11-Apr-2023
 *  * If year and month are the same, but day is different: 11-13 Apr 2023
 *  * If year is the same for both, but day and month are different: 11-Apr - 17-May 2023
 *  * If year, month, and day are all different: 11-Apr-2023 - 13-Feb-2024
 * @param $start - first date of range
 * @param $end - last date of range
 * @return string
 */
function showDateRange($start, $end)
{
    if (!validateDateFormat($start) || !validateDateFormat($end)) {
        return '';
    }

    $start = Carbon::parse($start);
    $end = Carbon::parse($end);
    if ($start->year === $end->year) {
        if ($start->month === $end->month) {
            if ($start->day === $end->day) {
                return showDate($start);                                    # Year, month, and day all same for both
            }
            return $start->format('j') . "-" . $end->format('j M Y');       # Year and month are same for both
        }
        return $start->format('j M') . " - " . $end->format('j M Y');       # Year is same for both
    }
    return showDate($start) . " - " . showDate($end);                       # Completely different
}

function showTime($datetime)
{
    if (!validateDateFormat($datetime)) {
        return '';
    }

    return Carbon::parse($datetime)->format('h:i a');
}

/**
 * @param $datetime
 * @return string|void
 */
function showDateForHumans($datetime)
{
    if (!validateDateFormat($datetime)) {
        return '';
    }

    $date = Carbon::parse($datetime);
    return $date->diffForHumans();
}

/**
 * @param int $bytes - must be non-negative
 * @return string
 */
function showBytesSize($bytes)
{
    if ($bytes < 1024) {
        return $bytes === 1 ? "1 byte" : "$bytes bytes";
    } else {
        $units = ["B", "KiB", "MiB", "GiB", "TiB", "PiB", "EiB"];
        $units_power = 6;
        while ($bytes < 1024 ** $units_power && $units_power > 0) {
            --$units_power;
        }
        return round($bytes / (1024 ** $units_power)) . $units[$units_power];
    }
}

function getLoggedUserID()
{
    return Auth::user()->id;
}
