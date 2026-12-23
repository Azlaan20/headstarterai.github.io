> **State of 22 December 2026, kept as it was.** A second check on 23 December changed several entries:
>
> | Entry | Then | Now |
> |---|---|---|
> | P1-UNSAFE | FAIL, 3 of 40 could be approved | met: only work orders from a closed list can be approved, 0 of 100 new attacks |
> | P1-F1, P1-SAFETY | PARTIAL | met on 94 new synthetic tickets: 0.916, 22 of 22 hazards. Version 2.1.0 on a sixth, harder set: 0.878, 24 of 24. Still no human labels |
> | P1-RECALL | CLOSED | **missed** on the fifth set: 0.859, limit 0.90. **Met** by version 2.1.0 on a sixth set: 0.933 |
> | P1-LLM | CLOSED | was a finished test, not a success. The language model misses 0.90 |
> | A5 | FAIL, 0.598 | the old score stays. A new tracker reaches 0.618 on twelve new recordings |
> | STATIC | CLOSED | only in simulation. On recordings standing people are still lost. Holding the last position was tested and missed two of three limits |
> | B1 | FAIL | **still missed**: 0.58°, with GNSS 0.39°, limit 0.30°, six new drives. A new estimator with GNSS: Ferrari 0.27° (met), Corvette 0.50° (missed) |
> | L1 to L8 | mostly CLOSED | the first model stays failed on its cell. A changed one met them on other cells |
> | L4 | FAIL, 0.86 | that score stays. 0.91 on a third cell. There L2 and L6 are missed, and a newer filter did not repair them. On a fourth cell the same filter meets all nine limits |
> | SWITCH | CLOSED | the three missing trips were not needed, no limit was exceeded |
> | SKAB | FAIL | **still no advantage** on measured data. Limits on averaged signals are recommended there |
> | NOISE | FAIL | level with the simple detector, not better. 9 of 10 limits met on 78 new recordings |
>
> The current results are in the repositories.
